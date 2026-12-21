// Brains Wrapped 2026: aggregates a verified user's year from Postgres + local brain metadata,
// computes their archetype, streaks, peak hour, top board of advisors, and tapped brainpower.
import { clientFamily } from "./admin.js";
import { db, hasDatabase } from "./db.js";
import { type Roundtable, roundtableName, roundtableSlug } from "./roundtables.js";
import { type SiteBrain, listBrains } from "./site.js";

export const WRAPPED_YEAR = 2026;

export interface WrappedBrain {
  slug: string;
  name: string;
  shortName: string;
  tagline: string | null;
  role: string | null;
  company: string | null;
  avatarUrl: string | null;
  categories: string[];
  quote: string | null;
  sampleQuestion: string | null;
  calls: number;
  sharePct: number;
  installedOnly: boolean;
  firstAskedAt: string | null;
  isRoundtable: boolean;
  sourcesCount: number;
  transcriptMinutes: number;
}

export interface WrappedArchetype {
  id: string;
  title: string;
  kicker: string;
  verdict: string;
  rarity: string;
  accent: string;
  sigil: "alchemist" | "hammer" | "polymath" | "disciple" | "channel" | "architect" | "chair" | "collector";
}

export interface WrappedData {
  year: number;
  isDemo: boolean;
  email: string;
  handle: string;
  joinedAt: string;
  memberNumber: number;
  earlierThanPct: number;
  totals: {
    calls: number;
    brainsConsulted: number;
    brainsInstalled: number;
    activeDays: number;
    longestStreak: number;
    busiestDay: { date: string; calls: number } | null;
    percentileTop: number; // e.g. 4 means "Top 4%"
    roundtableCalls: number;
    allSearchCalls: number;
  };
  topBrains: WrappedBrain[];
  heroBrain: WrappedBrain | null;
  clients: { name: string; calls: number; sharePct: number }[];
  hourlyActivity: number[]; // length 24 (UTC 0..23)
  peakHour: number;
  chronotype: { label: string; note: string };
  timeline: { label: string; date: string; calls: number }[];
  themes: { label: string; count: number }[];
  highlights: { query: string; brainName: string; brainSlug: string; at: string }[];
  brainpower: {
    hoursOfTalks: number;
    totalSources: number;
    longFormCount: number;
    postCount: number;
  };
  archetype: WrappedArchetype;
}

interface UserRow {
  id: string;
  email: string;
  created_at: Date | string;
}

interface ToolCallRow {
  brain_slug: string;
  tool: string;
  query: string | null;
  client_name: string | null;
  created_at: Date | string;
}

interface InstallRow {
  brain_slug: string;
  client: string | null;
  created_at: Date | string;
}

const THEME_PATTERNS: { label: string; re: RegExp }[] = [
  { label: "Pricing & packaging", re: /\b(pric\w*|monetiz\w*|tier|paywall|freemium|charg\w*|subscription|ltv|arpu|discount)\b/i },
  { label: "Distribution & growth", re: /\b(distribut\w*|growth|viral|seo|content|marketing|audience|channel|launch\w*|acquisition|funnel|ugc|cold\s*email)\b/i },
  { label: "Product & taste", re: /\b(product|design|craft|taste|ux|ui|mvp|ship\w*|roadmap|feature|simpl\w*|polish|onboarding)\b/i },
  { label: "Sales & offers", re: /\b(sales|sell\w*|offer|closing|outbound|pipeline|demo|lead|b2b|enterprise|copywrit\w*|landing\s*page)\b/i },
  { label: "Hiring & teams", re: /\b(hir\w*|team|culture|manag\w*|founder|cofounder|delegate|fire|firing|engineer|talent|org)\b/i },
  { label: "Fundraising & capital", re: /\b(fundrais\w*|investor|vc|seed|pitch|valuation|bootstrap\w*|equity|board|cap\s*table)\b/i },
  { label: "AI & agents", re: /\b(ai|llm|agent\w*|mcp|prompt|model|automat\w*|claude|gpt|cursor|coding)\b/i },
  { label: "Strategy & moat", re: /\b(strateg\w*|moat|competit\w*|position\w*|focus|say\w*\s+no|pivot|market|category|niche)\b/i },
  { label: "Mindset & leverage", re: /\b(leverage|wealth|decision|habit|focus|meaning|burnout|stress|sleep|health|time|energy)\b/i },
];

const CATEGORY_TO_THEME: Record<string, string> = {
  "indie-hackers": "Bootstrapping & shipping",
  "ai-builders": "AI & agents",
  ceos: "Strategy & leadership",
  investors: "First-principles & moats",
  marketers: "Distribution & growth",
  operators: "Execution & teams",
  health: "Energy & longevity",
  thinkers: "Mental models",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export async function findUserByEmail(email: string): Promise<UserRow | null> {
  if (!hasDatabase()) return null;
  const { rows } = await db().query<UserRow>(`select id, email, created_at from users where email = $1`, [email]);
  return rows[0] ?? null;
}

/** Count an unlock for the admin dashboard. Never throws: a counting problem shouldn't cost someone their Wrapped. */
export async function recordUnlock(userId: string): Promise<void> {
  try {
    await db().query(
      `insert into wrapped_unlocks (user_id) values ($1)
       on conflict (user_id) do update set opens = wrapped_unlocks.opens + 1, last_unlocked_at = now()`,
      [userId],
    );
  } catch (error) {
    console.error("wrapped unlock not recorded:", (error as Error).message);
  }
}

export function computeLongestStreak(dayStrings: string[]): number {
  const unique = [...new Set(dayStrings)].sort();
  if (!unique.length) return 0;
  let best = 1;
  let current = 1;
  for (let i = 1; i < unique.length; i++) {
    const prev = Date.parse(`${unique[i - 1]}T00:00:00Z`);
    const next = Date.parse(`${unique[i]}T00:00:00Z`);
    if (next - prev === 86_400_000) {
      current++;
      if (current > best) best = current;
    } else {
      current = 1;
    }
  }
  return best;
}

export function classifyChronotype(peakHour: number, totalCalls: number): { label: string; note: string } {
  if (totalCalls === 0) {
    return { label: "Quiet Hours", note: "Your boardroom is set up and waiting for its first late-night question." };
  }
  if (peakHour >= 5 && peakHour < 9) {
    return { label: "Dawn Operator", note: "You pick founders' brains before the rest of the internet wakes up." };
  }
  if (peakHour >= 9 && peakHour < 13) {
    return { label: "Morning Architect", note: "Coffee in one hand, primary-source playbooks in the other." };
  }
  if (peakHour >= 13 && peakHour < 18) {
    return { label: "Midday Tactician", note: "Right in the thick of shipping, pulling receipts mid-sprint." };
  }
  if (peakHour >= 18 && peakHour < 22) {
    return { label: "Golden-Hour Strategist", note: "When the meetings end, the real decisions begin." };
  }
  return { label: "Midnight Founder", note: "Your sharpest questions happen after everyone else logs off." };
}

export function pickArchetype(input: {
  totalCalls: number;
  distinctBrains: number;
  topBrainShare: number;
  roundtableCalls: number;
  peakHour: number;
  categories: Map<string, number>;
  topTheme: string | null;
}): WrappedArchetype {
  const { totalCalls, distinctBrains, topBrainShare, roundtableCalls, peakHour, categories, topTheme } = input;
  const cat = (key: string) => categories.get(key) ?? 0;

  if (totalCalls === 0) {
    return {
      id: "collector",
      title: "The Quiet Collector",
      kicker: "2026 ARCHETYPE",
      verdict: "You assembled the room and pulled up the chairs. Next year, start the interrogation.",
      rarity: "Founding member",
      accent: "#ff0083",
      sigil: "collector",
    };
  }
  if (roundtableCalls >= 3 && roundtableCalls / totalCalls >= 0.25) {
    return {
      id: "chair",
      title: "The Roundtable Chair",
      kicker: "2026 ARCHETYPE",
      verdict: "You never settle for one opinion when you can put five founders across the table from each other.",
      rarity: "Top 8% multi-brain style",
      accent: "#ff0083",
      sigil: "chair",
    };
  }
  if (totalCalls >= 5 && topBrainShare >= 0.56) {
    return {
      id: "disciple",
      title: "The Single-Minded Disciple",
      kicker: "2026 ARCHETYPE",
      verdict: "You didn't want a noisy panel. You picked one voice you trusted and went straight to bedrock.",
      rarity: "Deep-focus cohort",
      accent: "#d4006c",
      sigil: "disciple",
    };
  }
  if (distinctBrains >= 5 && (peakHour >= 22 || peakHour < 5)) {
    return {
      id: "polymath",
      title: "Late-Night Generalist",
      kicker: "2026 ARCHETYPE",
      verdict: "Past 10 PM, you bounce from indie hackers to billion-dollar CEOs without slowing down.",
      rarity: "Late-hours cohort",
      accent: "#ff2b93",
      sigil: "polymath",
    };
  }
  if (cat("marketers") >= cat("ceos") && (cat("marketers") >= 2 || topTheme === "Distribution & growth" || topTheme === "Sales & offers")) {
    return {
      id: "channel",
      title: "The Distribution Maximalist",
      kicker: "2026 ARCHETYPE",
      verdict: "Product is table stakes to you. You showed up for the unfair channel, the hook, and the pricing page.",
      rarity: "Growth-first · 14% of users",
      accent: "#ff0083",
      sigil: "channel",
    };
  }
  if (cat("indie-hackers") >= cat("ceos") && cat("indie-hackers") >= cat("investors") && cat("indie-hackers") > 0) {
    return {
      id: "alchemist",
      title: "The Bootstrapper's Alchemist",
      kicker: "2026 ARCHETYPE",
      verdict: "Small team, high leverage, zero committee meetings. You ship before breakfast and price before lunch.",
      rarity: "Solo-speed · 19% of users",
      accent: "#ff0083",
      sigil: "alchemist",
    };
  }
  if (cat("ceos") + cat("operators") > cat("ai-builders") + cat("thinkers")) {
    return {
      id: "hammer",
      title: "The Velvet Hammer",
      kicker: "2026 ARCHETYPE",
      verdict: "Short memos, ruthless focus, and a low tolerance for polite consensus. You ask how the greats say no.",
      rarity: "Executive tier · 11% of users",
      accent: "#d4006c",
      sigil: "hammer",
    };
  }
  return {
    id: "architect",
    title: "The First-Principles Architect",
    kicker: "2026 ARCHETYPE",
    verdict: "You skip the surface tactics and strip every problem down to the mental model underneath.",
    rarity: "Systems mind · 15% of users",
    accent: "#ff0083",
    sigil: "architect",
  };
}

function cleanQuery(raw: string): string {
  return raw.replace(/\s+/g, " ").trim().replace(/^["'“]+|["'”]+$/g, "");
}

function pickHighlightQueries(
  calls: ToolCallRow[],
  nameOf: (slug: string) => string,
): { query: string; brainName: string; brainSlug: string; at: string }[] {
  const seen = new Set<string>();
  const scored: { score: number; query: string; brainName: string; brainSlug: string; at: string }[] = [];
  for (const row of calls) {
    if (!row.query) continue;
    const q = cleanQuery(row.query);
    if (q.length < 10 || q.length > 160) continue;
    const norm = q.toLowerCase();
    if (seen.has(norm)) continue;
    seen.add(norm);
    // Prefer natural, specific questions (3-18 words, question mark or rich phrasing) over single keywords.
    const words = q.split(/\s+/).length;
    const score =
      (words >= 4 && words <= 18 ? 30 : words >= 2 ? 12 : 0) +
      (q.includes("?") ? 15 : 0) +
      Math.min(20, q.length / 4);
    scored.push({
      score,
      query: q,
      brainName: nameOf(row.brain_slug),
      brainSlug: row.brain_slug,
      at: new Date(row.created_at).toISOString(),
    });
  }
  scored.sort((a, b) => b.score - a.score || b.at.localeCompare(a.at));
  // Try to diversify across brains when possible.
  const picked: typeof scored = [];
  const usedBrains = new Set<string>();
  for (const item of scored) {
    if (picked.length >= 3) break;
    if (!usedBrains.has(item.brainSlug) || scored.length <= 3) {
      picked.push(item);
      usedBrains.add(item.brainSlug);
    }
  }
  for (const item of scored) {
    if (picked.length >= 3) break;
    if (!picked.includes(item)) picked.push(item);
  }
  return picked.map(({ query, brainName, brainSlug, at }) => ({ query, brainName, brainSlug, at }));
}

function extractThemes(calls: ToolCallRow[], consultedBrains: WrappedBrain[]): { label: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const row of calls) {
    if (!row.query) continue;
    for (const theme of THEME_PATTERNS) {
      if (theme.re.test(row.query)) {
        counts.set(theme.label, (counts.get(theme.label) ?? 0) + 1);
      }
    }
  }
  // Blend with consulted brain categories so sparse-query users still get crisp, honest themes.
  if (counts.size < 3) {
    for (const b of consultedBrains) {
      const weight = Math.max(1, Math.round(b.calls / 3));
      for (const c of b.categories) {
        const label = CATEGORY_TO_THEME[c];
        if (label) counts.set(label, (counts.get(label) ?? 0) + weight);
      }
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([label, count]) => ({ label, count }));
}

function buildTimeline(calls: ToolCallRow[]): { label: string; date: string; calls: number }[] {
  if (!calls.length) return [];
  const byDay = new Map<string, number>();
  for (const c of calls) {
    const day = new Date(c.created_at).toISOString().slice(0, 10);
    byDay.set(day, (byDay.get(day) ?? 0) + 1);
  }
  const sortedDays = [...byDay.keys()].sort();
  const firstMs = Date.parse(`${sortedDays[0]}T00:00:00Z`);
  const lastMs = Math.max(Date.parse(`${sortedDays.at(-1)!}T00:00:00Z`), firstMs);
  const spanDays = Math.max(1, Math.round((lastMs - firstMs) / 86_400_000) + 1);

  // Bucket into 14–28 crisp bars so the activity wave always reads cleanly whether a user was active for 3 days or 90 days.
  const buckets = Math.min(24, Math.max(10, spanDays));
  const bucketMs = Math.max(86_400_000, Math.ceil((spanDays * 86_400_000) / buckets));
  const out: { label: string; date: string; calls: number }[] = [];
  for (let i = 0; i < buckets; i++) {
    const start = firstMs + i * bucketMs;
    const end = start + bucketMs;
    let sum = 0;
    for (const [day, count] of byDay) {
      const t = Date.parse(`${day}T00:00:00Z`);
      if (t >= start && t < end) sum += count;
    }
    const d = new Date(start);
    out.push({
      label: `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`,
      date: d.toISOString().slice(0, 10),
      calls: sum,
    });
  }
  return out;
}

function handleFromEmail(email: string): string {
  const local = email.split("@")[0] ?? "builder";
  return local.replace(/[._+-]+/g, " ").replace(/\b\w/g, (m) => m.toUpperCase()).slice(0, 28);
}

export async function buildUserWrapped(
  userId: string,
  dataDir: string,
  roundtables: Roundtable[],
): Promise<WrappedData | null> {
  const [siteBrains, userRes, callsRes, installsRes, cohortRes, rankRes] = await Promise.all([
    listBrains(dataDir),
    db().query<UserRow>(`select id, email, created_at from users where id = $1`, [userId]),
    db().query<ToolCallRow>(
      `select brain_slug, tool, query, client_name, created_at
         from tool_calls where user_id = $1 order by created_at asc`,
      [userId],
    ),
    db().query<InstallRow>(
      `select brain_slug, client, created_at from installs where user_id = $1 order by created_at asc`,
      [userId],
    ),
    db().query<{ member_number: string; total_users: string }>(
      `select
         (select count(*) from users where created_at <= (select created_at from users where id = $1)) as member_number,
         (select count(*) from users) as total_users`,
      [userId],
    ),
    db().query<{ users_with_more: string; active_users: string }>(
      `with mine as (select count(*) as n from tool_calls where user_id = $1),
            others as (select user_id, count(*) as n from tool_calls where user_id is not null group by user_id)
       select
         (select count(*) from others, mine where others.n > mine.n) as users_with_more,
         (select count(*) from others) as active_users`,
      [userId],
    ),
  ]);

  const user = userRes.rows[0];
  if (!user) return null;

  const brainMap = new Map<string, SiteBrain>(siteBrains.map((b) => [b.slug, b]));
  const rtMap = new Map<string, Roundtable>(roundtables.map((r) => [roundtableSlug(r), r]));

  const calls = callsRes.rows;
  const installs = installsRes.rows;
  const totalCalls = calls.length;

  const memberNumber = Math.max(1, Number(cohortRes.rows[0]?.member_number ?? 1));
  const totalUsers = Math.max(1, Number(cohortRes.rows[0]?.total_users ?? 1));
  const earlierThanPct = totalUsers <= 1 ? 99 : Math.max(1, Math.min(99, Math.round(((totalUsers - memberNumber) / totalUsers) * 100)));

  const usersWithMore = Number(rankRes.rows[0]?.users_with_more ?? 0);
  const activeUsers = Math.max(1, Number(rankRes.rows[0]?.active_users ?? 1));
  const percentileTop = totalCalls === 0 ? 100 : Math.max(1, Math.min(99, Math.ceil(((usersWithMore + 1) / activeUsers) * 100)));

  const slugStats = new Map<string, { calls: number; firstAt: string | null }>();
  const dayCounts = new Map<string, number>();
  const hourly = Array<number>(24).fill(0);
  const clientCounts = new Map<string, number>();
  let roundtableCalls = 0;
  let allSearchCalls = 0;

  for (const row of calls) {
    const iso = new Date(row.created_at).toISOString();
    const day = iso.slice(0, 10);
    const hour = new Date(row.created_at).getUTCHours();
    dayCounts.set(day, (dayCounts.get(day) ?? 0) + 1);
    hourly[hour]++;

    const fam = clientFamily(row.client_name).family;
    if (fam !== "Unknown") clientCounts.set(fam, (clientCounts.get(fam) ?? 0) + 1);

    if (row.brain_slug === "all") {
      allSearchCalls++;
    } else {
      if (rtMap.has(row.brain_slug) || row.tool === "ask_all") roundtableCalls++;
      const entry = slugStats.get(row.brain_slug) ?? { calls: 0, firstAt: iso };
      entry.calls++;
      if (!entry.firstAt || iso < entry.firstAt) entry.firstAt = iso;
      slugStats.set(row.brain_slug, entry);
    }
  }

  // Include installed brains with 0 calls so quiet installers still see who they invited in.
  const installedSlugs = new Set<string>();
  for (const inst of installs) {
    if (inst.brain_slug && inst.brain_slug !== "all") {
      installedSlugs.add(inst.brain_slug);
      if (!slugStats.has(inst.brain_slug)) {
        slugStats.set(inst.brain_slug, { calls: 0, firstAt: new Date(inst.created_at).toISOString() });
      }
    }
    if (inst.client) {
      const fam = clientFamily(inst.client).family;
      if (fam !== "Unknown" && !clientCounts.size) clientCounts.set(fam, 1);
    }
  }

  const nameOf = (slug: string): string => {
    if (slug === "all") return "All Brains";
    const b = brainMap.get(slug);
    if (b) return b.name;
    const rt = rtMap.get(slug);
    if (rt) return roundtableName(rt);
    return slug
      .split("-")
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .join(" ");
  };

  const nonAllCallTotal = [...slugStats.values()].reduce((acc, s) => acc + s.calls, 0);
  const shareDenom = Math.max(1, nonAllCallTotal);

  const rankedBrains: WrappedBrain[] = [...slugStats.entries()]
    .sort((a, b) => b[1].calls - a[1].calls || (a[1].firstAt ?? "").localeCompare(b[1].firstAt ?? ""))
    .map(([slug, st]) => {
      const b = brainMap.get(slug);
      const rt = rtMap.get(slug);
      if (b) {
        const posts = b.stats.xPostCount + (b.stats.linkedinPostCount ?? 0);
        return {
          slug,
          name: b.name,
          shortName: b.shortName,
          tagline: b.tagline,
          role: b.role,
          company: b.company,
          avatarUrl: b.avatarUrl,
          categories: b.categories,
          quote: b.quote?.text ?? b.principles[0]?.text ?? null,
          sampleQuestion: b.topics[0]?.sampleQuestion ?? null,
          calls: st.calls,
          sharePct: st.calls ? Math.max(1, Math.round((st.calls / shareDenom) * 100)) : 0,
          installedOnly: st.calls === 0,
          firstAskedAt: st.firstAt,
          isRoundtable: false,
          sourcesCount: b.stats.longFormCount + posts,
          transcriptMinutes: b.stats.transcriptMinutes,
        };
      }
      if (rt) {
        const members = rt.people.map((p) => brainMap.get(p.slug)).filter((x): x is SiteBrain => Boolean(x));
        const sourcesCount = members.reduce((s, m) => s + m.stats.longFormCount + m.stats.xPostCount + (m.stats.linkedinPostCount ?? 0), 0);
        const transcriptMinutes = members.reduce((s, m) => s + m.stats.transcriptMinutes, 0);
        return {
          slug,
          name: roundtableName(rt),
          shortName: roundtableName(rt),
          tagline: rt.blurb,
          role: `${members.length}-founder roundtable`,
          company: "The Brains",
          avatarUrl: members[0]?.avatarUrl ?? null,
          categories: [...new Set(members.flatMap((m) => m.categories))],
          quote: rt.questions[0] ?? null,
          sampleQuestion: rt.questions[0] ?? null,
          calls: st.calls,
          sharePct: st.calls ? Math.max(1, Math.round((st.calls / shareDenom) * 100)) : 0,
          installedOnly: st.calls === 0,
          firstAskedAt: st.firstAt,
          isRoundtable: true,
          sourcesCount,
          transcriptMinutes,
        };
      }
      return {
        slug,
        name: nameOf(slug),
        shortName: nameOf(slug),
        tagline: null,
        role: null,
        company: null,
        avatarUrl: null,
        categories: [],
        quote: null,
        sampleQuestion: null,
        calls: st.calls,
        sharePct: st.calls ? Math.max(1, Math.round((st.calls / shareDenom) * 100)) : 0,
        installedOnly: st.calls === 0,
        firstAskedAt: st.firstAt,
        isRoundtable: false,
        sourcesCount: 0,
        transcriptMinutes: 0,
      };
    });

  // Compute tapped brainpower across unique brains consulted or installed.
  const tappedSlugs = new Set<string>();
  for (const b of rankedBrains) {
    if (b.isRoundtable) {
      const rt = rtMap.get(b.slug);
      if (rt) for (const p of rt.people) tappedSlugs.add(p.slug);
    } else if (brainMap.has(b.slug)) {
      tappedSlugs.add(b.slug);
    }
  }
  let totalMinutes = 0;
  let longFormCount = 0;
  let postCount = 0;
  for (const slug of tappedSlugs) {
    const b = brainMap.get(slug);
    if (!b) continue;
    totalMinutes += b.stats.transcriptMinutes;
    longFormCount += b.stats.longFormCount;
    postCount += b.stats.xPostCount + (b.stats.linkedinPostCount ?? 0);
  }

  let busiestDay: { date: string; calls: number } | null = null;
  for (const [date, count] of dayCounts) {
    if (!busiestDay || count > busiestDay.calls) busiestDay = { date, calls: count };
  }

  let peakHour = 14;
  let peakHourVal = -1;
  for (let h = 0; h < 24; h++) {
    if (hourly[h] > peakHourVal) {
      peakHourVal = hourly[h];
      peakHour = h;
    }
  }

  const totalClientCalls = [...clientCounts.values()].reduce((a, b) => a + b, 0) || 1;
  const clients = [...clientCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([name, count]) => ({
      name,
      calls: count,
      sharePct: Math.max(1, Math.round((count / totalClientCalls) * 100)),
    }));

  const categories = new Map<string, number>();
  for (const b of rankedBrains) {
    const w = Math.max(1, b.calls);
    for (const c of b.categories) categories.set(c, (categories.get(c) ?? 0) + w);
  }

  const themes = extractThemes(calls, rankedBrains);
  const highlights = pickHighlightQueries(calls, nameOf);
  const consultedCount = rankedBrains.filter((b) => b.calls > 0).length;
  const heroBrain = rankedBrains[0] ?? null;
  const topBrainShare = heroBrain && totalCalls > 0 ? heroBrain.calls / Math.max(1, totalCalls) : 0;

  const archetype = pickArchetype({
    totalCalls,
    distinctBrains: Math.max(consultedCount, rankedBrains.length),
    topBrainShare,
    roundtableCalls,
    peakHour,
    categories,
    topTheme: themes[0]?.label ?? null,
  });

  return {
    year: WRAPPED_YEAR,
    isDemo: false,
    email: user.email,
    handle: handleFromEmail(user.email),
    joinedAt: new Date(user.created_at).toISOString(),
    memberNumber,
    earlierThanPct,
    totals: {
      calls: totalCalls,
      brainsConsulted: consultedCount,
      brainsInstalled: Math.max(installedSlugs.size, rankedBrains.length),
      activeDays: dayCounts.size,
      longestStreak: computeLongestStreak([...dayCounts.keys()]),
      busiestDay,
      percentileTop,
      roundtableCalls,
      allSearchCalls,
    },
    topBrains: rankedBrains.slice(0, 5),
    heroBrain,
    clients,
    hourlyActivity: hourly,
    peakHour,
    chronotype: classifyChronotype(peakHour, totalCalls),
    timeline: buildTimeline(calls),
    themes,
    highlights,
    brainpower: {
      hoursOfTalks: Math.round(totalMinutes / 60),
      totalSources: longFormCount + postCount,
      longFormCount,
      postCount,
    },
    archetype,
  };
}

/** Realistic sample Wrapped built from real local brains in data/brains/, for preview & local testing. */
export async function buildDemoWrapped(dataDir: string): Promise<WrappedData> {
  const all = (await listBrains(dataDir)).filter((b) => b.status === "ready");
  const preferred = ["steve-jobs", "alex-hormozi", "paul-graham", "dhh", "peter-thiel", "mrbeast", "jensen-huang", "garry-tan"];
  const picked: SiteBrain[] = [];
  for (const slug of preferred) {
    const found = all.find((b) => b.slug === slug);
    if (found && picked.length < 5) picked.push(found);
  }
  for (const b of all) {
    if (picked.length >= 5) break;
    if (!picked.includes(b)) picked.push(b);
  }

  const callWeights = [118, 74, 52, 40, 28];
  const totalCalls = callWeights.reduce((a, b) => a + b, 0);
  const sharePcts = [38, 24, 17, 13, 8];
  const firstDates = ["2026-10-16T22:14:00Z", "2026-10-19T14:32:00Z", "2026-10-25T23:05:00Z", "2026-11-02T19:48:00Z", "2026-11-11T08:12:00Z"];

  const topBrains: WrappedBrain[] = picked.map((b, idx) => {
    const calls = callWeights[idx] ?? 15;
    const posts = b.stats.xPostCount + (b.stats.linkedinPostCount ?? 0);
    return {
      slug: b.slug,
      name: b.name,
      shortName: b.shortName,
      tagline: b.tagline,
      role: b.role,
      company: b.company,
      avatarUrl: b.avatarUrl,
      categories: b.categories,
      quote: b.quote?.text ?? b.principles[0]?.text ?? null,
      sampleQuestion: b.topics[0]?.sampleQuestion ?? null,
      calls,
      sharePct: sharePcts[idx] ?? Math.round((calls / totalCalls) * 100),
      installedOnly: false,
      firstAskedAt: firstDates[idx] ?? "2026-11-01T12:00:00Z",
      isRoundtable: false,
      sourcesCount: b.stats.longFormCount + posts,
      transcriptMinutes: b.stats.transcriptMinutes,
    };
  });

  const totalMinutes = picked.reduce((s, b) => s + b.stats.transcriptMinutes, 0);
  const longFormCount = picked.reduce((s, b) => s + b.stats.longFormCount, 0);
  const postCount = picked.reduce((s, b) => s + b.stats.xPostCount + (b.stats.linkedinPostCount ?? 0), 0);

  const hourly = [18, 12, 6, 2, 1, 1, 3, 7, 11, 16, 19, 14, 10, 12, 17, 15, 13, 14, 18, 22, 24, 26, 31, 24];
  const timeline = [
    { label: "Oct 16", date: "2026-10-16", calls: 11 },
    { label: "Oct 20", date: "2026-10-20", calls: 18 },
    { label: "Oct 24", date: "2026-10-24", calls: 9 },
    { label: "Oct 28", date: "2026-10-28", calls: 24 },
    { label: "Nov 1", date: "2026-11-01", calls: 16 },
    { label: "Nov 5", date: "2026-11-05", calls: 31 },
    { label: "Nov 9", date: "2026-11-09", calls: 22 },
    { label: "Nov 13", date: "2026-11-13", calls: 14 },
    { label: "Nov 17", date: "2026-11-17", calls: 28 },
    { label: "Nov 21", date: "2026-11-21", calls: 36 },
    { label: "Nov 25", date: "2026-11-25", calls: 19 },
    { label: "Nov 29", date: "2026-11-29", calls: 27 },
    { label: "Dec 3", date: "2026-12-03", calls: 21 },
    { label: "Dec 7", date: "2026-12-07", calls: 34 },
    { label: "Dec 11", date: "2026-12-11", calls: 29 },
    { label: "Dec 15", date: "2026-12-15", calls: 23 },
  ];

  const categories = new Map<string, number>();
  for (const b of topBrains) {
    for (const c of b.categories) categories.set(c, (categories.get(c) ?? 0) + b.calls);
  }

  return {
    year: WRAPPED_YEAR,
    isDemo: true,
    email: "sample@brains.ceo",
    handle: "Sample Builder",
    joinedAt: "2026-10-16T18:20:00Z",
    memberNumber: 142,
    earlierThanPct: 91,
    totals: {
      calls: totalCalls,
      brainsConsulted: 9,
      brainsInstalled: 11,
      activeDays: 44,
      longestStreak: 11,
      busiestDay: { date: "2026-11-21", calls: 29 },
      percentileTop: 4,
      roundtableCalls: 26,
      allSearchCalls: 14,
    },
    topBrains,
    heroBrain: topBrains[0] ?? null,
    clients: [
      { name: "Claude Code", calls: 194, sharePct: 62 },
      { name: "Cursor", calls: 72, sharePct: 23 },
      { name: "ChatGPT", calls: 31, sharePct: 10 },
      { name: "Claude", calls: 15, sharePct: 5 },
    ],
    hourlyActivity: hourly,
    peakHour: 22,
    chronotype: classifyChronotype(22, totalCalls),
    timeline,
    themes: [
      { label: "Product & taste", count: 42 },
      { label: "Pricing & packaging", count: 31 },
      { label: "Distribution & growth", count: 27 },
      { label: "Focus & saying no", count: 19 },
      { label: "Hiring & teams", count: 14 },
    ],
    highlights: [
      {
        query: "How do I decide which features to kill before launch?",
        brainName: topBrains[0]?.name ?? "Steve Jobs",
        brainSlug: topBrains[0]?.slug ?? "steve-jobs",
        at: "2026-11-21T22:18:00Z",
      },
      {
        query: "How should I structure a grand slam offer without discounting?",
        brainName: topBrains[1]?.name ?? "Alex Hormozi",
        brainSlug: topBrains[1]?.slug ?? "alex-hormozi",
        at: "2026-11-05T14:42:00Z",
      },
      {
        query: "When is it worth rewriting vs shipping ugly to validate demand?",
        brainName: topBrains[2]?.name ?? "Pieter Levels",
        brainSlug: topBrains[2]?.slug ?? "pieter-levels",
        at: "2026-12-07T23:11:00Z",
      },
    ],
    brainpower: {
      hoursOfTalks: Math.max(120, Math.round(totalMinutes / 60)),
      totalSources: longFormCount + postCount,
      longFormCount,
      postCount,
    },
    archetype: pickArchetype({
      totalCalls,
      distinctBrains: 9,
      topBrainShare: 0.38,
      roundtableCalls: 26,
      peakHour: 22,
      categories,
      topTheme: "Product & taste",
    }),
  };
}
