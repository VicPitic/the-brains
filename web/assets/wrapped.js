/* ─────────────────────────────────────────────────────────────────────────
 * BRAINS WRAPPED 2026 — STORYBOARD & EDITORIAL DECK
 *
 * Read top-to-bottom. Each `at` value is ms after slide mount.
 *
 *    0ms   slide enters directionally (translateX ±28px, 380ms ease-out)
 *   40ms   `.is-ready` triggers staged reveals (stagger 55–80ms per row)
 *   80ms   pink-duotone photo plates wipe open via clip-path curtain
 *  180ms   bar charts & ledger fills scale into place on GPU
 *  220ms   headline numeric counters roll up (ease-out cubic, 720ms)
 *  360ms   quote highlighters swipe across key lines
 * ───────────────────────────────────────────────────────────────────────── */

import { REDUCED_MOTION, fmtDate, h, icon, mountChrome, plural } from "./shared.js";

const TIMING = {
  handoffMs: 260,        // brief beat between verify success and theatre open
  slideDurationMs: 7400, // auto-advance window per slide
  counterMs: 720,        // ease-out cubic duration for numeric roll-ups
  swipeThresholdPx: 54,  // horizontal drag distance to change slide
  swipeVelocity: 0.11,   // px/ms flick velocity that commits slide change
};

const SLIDE_PLATES = [
  "pink-wash", // 01 Cover
  "paper",     // 02 Volume & Cadence
  "hot-pink",  // 03 #1 Brain
  "black",     // 04 Top 5 Ledger
  "paper",     // 05 What you kept asking
  "band",      // 06 When you think + AI stack
  "pink-wash", // 07 Archetype + 2x2 duotone collage
  "black",     // 08 Hours of talks condensed
  "paper",     // 09 Save your 2026 card
];

const POSTER_EDITIONS = {
  pink: {
    label: "Pink",
    swatch: "#ffd6ea",
    bg: "#ffd6ea",
    ink: "#191518",
    muted: "#68304d",
    line: "rgba(25, 21, 24, 0.18)",
    accent: "#cc0068",
    photoBase: "#ff8ec6",
  },
  paper: {
    label: "Paper",
    swatch: "#ffffff",
    bg: "#ffffff",
    ink: "#2b2b2b",
    muted: "#6e6e6e",
    line: "#e5e5e5",
    accent: "#d4006c",
    photoBase: "#ffd6ea",
  },
  black: {
    label: "Black",
    swatch: "#131313",
    bg: "#131313",
    ink: "#f2f2f2",
    muted: "#a0a0a0",
    line: "#2b2b2b",
    accent: "#ff2b93",
    photoBase: "#ff8ec6",
  },
};

/* ---------- Utilities ---------- */
const $ = (sel) => document.querySelector(sel);

function svgIcon(pathMarkup, cls = "") {
  const wrap = document.createElement("span");
  wrap.innerHTML = `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${pathMarkup}</svg>`;
  return wrap.firstElementChild;
}

const CTRL_ICONS = {
  pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  play: '<polygon points="7 4 20 12 7 20 7 4"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  download: '<path d="M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5M4 20h16"/>',
  replay: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
};

function fmtIsoDate(iso) {
  return iso ? fmtDate(String(iso).slice(0, 10)) : "";
}

function fmtHour(h24) {
  const mod = ((h24 % 24) + 24) % 24;
  if (mod === 0) return "12 AM";
  if (mod === 12) return "12 PM";
  return mod > 12 ? `${mod - 12} PM` : `${mod} AM`;
}

function initialsOf(name) {
  return (name || "TB")
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("");
}

/** Editorial rectangular pink-duotone founder photo (the signature brains.ceo look). */
function photoTile(brain, { hot = false, cls = "", style = null } = {}) {
  const wrap = h("span", { class: `w-photo${hot ? " is-hot" : ""}${cls ? ` ${cls}` : ""}`, style });
  if (brain?.avatarUrl) {
    const img = h("img", {
      src: brain.avatarUrl,
      alt: brain.name ? `Portrait of ${brain.name}` : "",
      loading: "eager",
      decoding: "async",
      referrerpolicy: "no-referrer",
    });
    img.addEventListener(
      "error",
      () => img.replaceWith(h("span", { class: "w-photo-initials", "aria-hidden": "true" }, initialsOf(brain.name))),
      { once: true },
    );
    wrap.append(img);
  } else {
    wrap.append(h("span", { class: "w-photo-initials", "aria-hidden": "true" }, initialsOf(brain?.name)));
  }
  return wrap;
}

function animateCounter(el, target, suffix = "") {
  const finalText = `${Math.round(target).toLocaleString("en")}${suffix}`;
  if (REDUCED_MOTION.matches || target <= 1) {
    el.textContent = finalText;
    return () => {};
  }
  let rafId = null;
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - start) / TIMING.counterMs);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = `${Math.round(target * eased).toLocaleString("en")}${suffix}`;
    if (t < 1) rafId = requestAnimationFrame(tick);
    else el.textContent = finalText;
  };
  el.textContent = `0${suffix}`;
  rafId = requestAnimationFrame(tick);
  return () => rafId && cancelAnimationFrame(rafId);
}

/* ---------- Flat Editorial Canvas PNG Exporter (1080 × 1350, zero gradients) ---------- */
function loadImg(url) {
  return new Promise((resolve) => {
    if (!url) return resolve(null);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function drawDuotoneRect(ctx, img, name, x, y, w, h, baseColor) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  ctx.fillStyle = baseColor;
  ctx.fillRect(x, y, w, h);

  if (img) {
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    const dx = x + (w - dw) / 2;
    const dy = y + (h - dh) * 0.25;
    ctx.filter = baseColor === "#ff0083" ? "grayscale(1) contrast(1.22) brightness(1.08)" : "grayscale(1) contrast(1.12) brightness(1.04)";
    ctx.globalCompositeOperation = "multiply";
    ctx.drawImage(img, dx, dy, dw, dh);
  } else {
    ctx.fillStyle = baseColor === "#ff0083" ? "#131313" : "#cc0068";
    ctx.font = '700 84px "Merriweather", Georgia, serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(initialsOf(name), x + w / 2, y + h / 2);
  }
  ctx.restore();
}

async function renderPosterBlob(data, editionKey) {
  const ed = POSTER_EDITIONS[editionKey] ?? POSTER_EDITIONS.pink;
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  try {
    await document.fonts.ready;
  } catch {}

  // Flat solid background — zero gradients
  ctx.fillStyle = ed.bg;
  ctx.fillRect(0, 0, W, H);

  const hero = data.heroBrain;
  const heroImg = hero?.avatarUrl ? await loadImg(hero.avatarUrl) : null;
  const pad = 76;

  // Top split header: giant Merriweather title on left, edge-to-edge pink-duotone portrait on right
  const photoSize = 440;
  drawDuotoneRect(ctx, heroImg, hero?.name ?? "The Brains", W - photoSize, 0, photoSize, photoSize, ed.photoBase);

  ctx.fillStyle = ed.muted;
  ctx.font = '700 22px ui-monospace, "SF Mono", Menlo, monospace';
  ctx.textBaseline = "top";
  ctx.fillText(`THE BRAINS · ${data.year}`, pad, 68);

  ctx.fillStyle = ed.accent;
  ctx.font = '700 22px "Lato", "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(hero ? "#1 brain" : "2026 member", pad, 168);

  ctx.fillStyle = ed.ink;
  ctx.font = '700 66px "Merriweather", Georgia, serif';
  const heroName = hero ? hero.name : "The Brains";
  const words = heroName.split(" ");
  if (words.length >= 2 && heroName.length > 11) {
    ctx.fillText(words[0], pad, 212);
    ctx.fillText(words.slice(1).join(" "), pad, 286);
  } else {
    ctx.fillText(heroName, pad, 224);
  }

  ctx.fillStyle = ed.muted;
  ctx.font = '400 24px "Lato", "Helvetica Neue", Arial, sans-serif';
  const heroSub = hero
    ? hero.calls > 0
      ? `${plural(hero.calls, "question", "questions")} · ${hero.sharePct}% of your year`
      : "Installed in 2026"
    : "Member #" + data.memberNumber;
  ctx.fillText(heroSub, pad, 384);

  // Full-width horizontal hairline under hero split
  ctx.strokeStyle = ed.line;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, photoSize);
  ctx.lineTo(W, photoSize);
  ctx.stroke();

  // Top 5 Roster — clean hairline ledger, zero boxes
  let y = photoSize + 52;
  ctx.fillStyle = ed.muted;
  ctx.font = '700 20px "Lato", "Helvetica Neue", Arial, sans-serif';
  ctx.fillText("Top brains", pad, y);
  y += 42;

  const roster = data.topBrains.slice(0, 5);
  roster.forEach((b, i) => {
    const rowY = y + i * 74;
    ctx.fillStyle = i === 0 ? ed.accent : ed.muted;
    ctx.font = '700 24px ui-monospace, "SF Mono", Menlo, monospace';
    ctx.fillText(String(i + 1).padStart(2, "0"), pad, rowY + 18);

    ctx.fillStyle = ed.ink;
    ctx.font = '700 32px "Merriweather", Georgia, serif';
    ctx.fillText(b.name, pad + 64, rowY + 12);

    ctx.fillStyle = ed.muted;
    ctx.textAlign = "right";
    ctx.font = '600 24px ui-monospace, "SF Mono", Menlo, monospace';
    ctx.fillText(b.calls > 0 ? `${b.calls.toLocaleString("en")} asks` : "installed", W - pad, rowY + 18);
    ctx.textAlign = "left";

    ctx.strokeStyle = ed.line;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pad, rowY + 62);
    ctx.lineTo(W - pad, rowY + 62);
    ctx.stroke();
  });

  // 3 Unboxed Metrics across a single horizontal band
  const metricsY = 936;
  const colW = (W - pad * 2) / 3;
  const stats = [
    { val: data.totals.calls.toLocaleString("en"), label: "Questions asked" },
    { val: `${data.brainpower.hoursOfTalks.toLocaleString("en")}h`, label: "Talks condensed" },
    { val: data.clients[0]?.name ?? "MCP", label: "Primary client" },
  ];
  stats.forEach((st, i) => {
    const x = pad + i * colW;
    ctx.fillStyle = ed.ink;
    ctx.font = st.val.length > 7 ? '700 38px "Merriweather", Georgia, serif' : '700 54px "Merriweather", Georgia, serif';
    ctx.fillText(st.val, x, metricsY);
    ctx.fillStyle = ed.muted;
    ctx.font = '400 22px "Lato", "Helvetica Neue", Arial, sans-serif';
    ctx.fillText(st.label, x, metricsY + 68);
  });

  // Divider above Archetype + Colophon
  const archY = 1084;
  ctx.strokeStyle = ed.line;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad, archY);
  ctx.lineTo(W - pad, archY);
  ctx.stroke();

  ctx.fillStyle = ed.accent;
  ctx.font = '700 20px "Lato", "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(data.archetype.rarity, pad, archY + 34);

  ctx.fillStyle = ed.ink;
  ctx.font = '700 42px "Merriweather", Georgia, serif';
  ctx.fillText(data.archetype.title, pad, archY + 72);

  // Colophon
  ctx.fillStyle = ed.muted;
  ctx.font = '600 22px ui-monospace, "SF Mono", Menlo, monospace';
  ctx.fillText("brains.ceo/wrapped", pad, H - 72);
  ctx.textAlign = "right";
  ctx.fillText(`#${String(data.memberNumber).padStart(4, "0")}`, W - pad, H - 72);

  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), "image/png"));
}

/* ---------- 9 Distinct Editorial Spreads ---------- */
function buildSlides(data, { onReplay }) {
  const hero = data.heroBrain;
  const hasCalls = data.totals.calls > 0;
  let currentEdition = "pink";

  // Helper to get a brain object for a slug (falls back cleanly)
  const brainBySlug = new Map(data.topBrains.map((b) => [b.slug, b]));

  return [
    /* 01 — COVER: Flat #ffd6ea poster + full-width 5-founder pink-duotone strip */
    () => {
      const stripBrains = data.topBrains.slice(0, 5);
      const slide = h(
        "article",
        { class: "w-slide w-s1" },
        h(
          "div",
          { class: "w-s1-top" },
          h("div", { class: "w-s1-year w-reveal", style: "--d:0ms" }, String(data.year)),
          h(
            "div",
            { class: "w-s1-right w-reveal", style: "--d:70ms" },
            h("h2", { class: "w-h" }, "The founders you thought with."),
            h(
              "div",
              { class: "w-s1-meta" },
              h("span", {}, "Member ", h("strong", {}, `#${String(data.memberNumber).padStart(4, "0")}`)),
              h("span", {}, "Joined ", h("strong", {}, fmtIsoDate(data.joinedAt) || "2026")),
              h("span", {}, "Earlier than ", h("strong", {}, `${data.earlierThanPct}%`)),
            ),
          ),
        ),
        stripBrains.length
          ? h(
              "div",
              { class: "w-s1-strip", "aria-hidden": "true" },
              stripBrains.map((b, i) =>
                photoTile(b, {
                  hot: i === 0 || i === 3,
                  cls: "w-curtain",
                  style: `--d:${120 + i * 65}ms`,
                }),
              ),
            )
          : null,
      );
      return { el: slide };
    },

    /* 02 — VOLUME: Stark white paper, giant Merriweather numeral, flat unboxed bar chart */
    () => {
      const numEl = h("div", { class: "w-big-num w-reveal", style: "--d:40ms" }, "0");
      const maxBucket = Math.max(1, ...data.timeline.map((t) => t.calls));
      const peakBucket = data.timeline.reduce((best, cur) => (cur.calls > (best?.calls ?? -1) ? cur : best), null);

      const slide = h(
        "article",
        { class: "w-slide w-s2" },
        h(
          "p",
          { class: "w-label w-reveal", style: "--d:0ms" },
          hasCalls ? `Top ${data.totals.percentileTop}% of Brains users in ${data.year}` : `Joined in ${data.year}`,
        ),
        h(
          "div",
          { class: "w-s2-hero" },
          numEl,
          h("h2", { class: "w-h w-reveal", style: "--d:90ms" }, hasCalls ? (data.totals.calls === 1 ? "question asked." : "questions asked.") : data.totals.brainsInstalled === 1 ? "brain installed." : "brains installed."),
        ),
        h(
          "div",
          { class: "w-s2-rule w-reveal", style: "--d:150ms" },
          h("div", { class: "w-s2-stat" }, h("strong", {}, String(data.totals.activeDays)), h("span", {}, "Active days")),
          h("div", { class: "w-s2-stat" }, h("strong", {}, `${data.totals.longestStreak} days`), h("span", {}, "Longest streak")),
          h(
            "div",
            { class: "w-s2-stat" },
            h("strong", {}, String(Math.max(data.totals.brainsConsulted, data.totals.brainsInstalled))),
            h("span", {}, hasCalls ? "Brains consulted" : "Brains ready"),
          ),
        ),
        data.timeline.length
          ? h(
              "div",
              { class: "w-bars-wrap w-reveal", style: "--d:210ms" },
              h(
                "div",
                { class: "w-bars-meta" },
                h("span", {}, `${data.timeline[0]?.label ?? ""} to ${data.timeline.at(-1)?.label ?? ""}`),
                data.totals.busiestDay
                  ? h("span", {}, `Busiest day: ${fmtIsoDate(data.totals.busiestDay.date)} (${data.totals.busiestDay.calls})`)
                  : null,
              ),
              h(
                "div",
                { class: "w-bars", "aria-hidden": "true" },
                data.timeline.map((bucket, i) => {
                  const pct = Math.max(8, Math.round((bucket.calls / maxBucket) * 100));
                  const isPeak = peakBucket && bucket.date === peakBucket.date && bucket.calls > 0;
                  return h("span", {
                    class: `w-bar${isPeak ? " is-peak" : ""}`,
                    style: `--h:${pct}%;--i:${i}`,
                    title: `${bucket.label}: ${plural(bucket.calls, "question", "questions")}`,
                  });
                }),
              ),
            )
          : null,
      );

      let stopCounter = () => {};
      return {
        el: slide,
        onEnter: () => {
          stopCounter = animateCounter(numEl, hasCalls ? data.totals.calls : data.totals.brainsInstalled);
        },
        onExit: () => stopCounter(),
      };
    },

    /* 03 — #1 BRAIN: Asymmetric full-impact hot-pink poster with huge duotone portrait */
    () => {
      const slide = h(
        "article",
        { class: "w-slide w-s3" },
        hero ? photoTile(hero, { hot: false, cls: "w-s3-photo w-curtain", style: "--d:70ms" }) : null,
        h(
          "div",
          { class: "w-s3-copy" },
          h("span", { class: "w-s3-rank w-reveal", style: "--d:0ms" }, hero ? "#1 BRAIN OF 2026" : "2026"),
          h("h2", { class: "w-h w-reveal", style: "--d:80ms" }, hero ? hero.name : "Your #1 seat is open."),
          h(
            "p",
            { class: "w-s3-stats w-reveal", style: "--d:150ms" },
            hero
              ? hero.calls > 0
                ? `${plural(hero.calls, "question", "questions")} · ${hero.sharePct}% of your year`
                : "First brain you connected in 2026."
              : "Connect a brain on brains.ceo to start.",
          ),
          hero?.quote
            ? h("blockquote", { class: "w-s3-quote w-reveal", style: "--d:220ms" }, h("mark", {}, `“${hero.quote}”`))
            : null,
          hero?.firstAskedAt
            ? h("span", { class: "w-hand-note w-reveal", style: "--d:300ms" }, `${hero.calls > 0 ? "first asked" : "added"} ${fmtIsoDate(hero.firstAskedAt)}`)
            : null,
        ),
      );
      return { el: slide };
    },

    /* 04 — TOP 5 LEDGER: Black plate, oversized #1 duotone left + clean hairline ledger right */
    () => {
      const list = data.topBrains.slice(0, 5);
      const maxCalls = Math.max(1, ...list.map((b) => b.calls));
      const slide = h(
        "article",
        { class: "w-slide w-s4" },
        hero ? photoTile(hero, { hot: true, cls: "w-s4-lead-photo w-curtain", style: "--d:90ms" }) : null,
        h(
          "div",
          { class: "w-s4-col" },
          h("p", { class: "w-label w-reveal", style: "--d:0ms" }, "Your 2026 lineup"),
          h("h2", { class: "w-h w-reveal", style: "--d:60ms" }, list.length > 1 ? `Your top ${list.length} brains.` : "Your top brain."),
          list.length
            ? h(
                "ol",
                { class: "w-ledger" },
                list.map((b, i) => {
                  const widthPct = b.calls > 0 ? Math.max(12, Math.round((b.calls / maxCalls) * 100)) : 24;
                  return h(
                    "li",
                    { class: "w-ledger-row", style: `--i:${i}` },
                    h("span", { class: "w-ledger-rank" }, String(i + 1).padStart(2, "0")),
                    photoTile(b, { hot: i === 0, cls: "w-ledger-thumb" }),
                    h(
                      "div",
                      { class: "w-ledger-main" },
                      h("span", { class: "w-ledger-name" }, b.name),
                      h("div", { class: "w-ledger-track" }, h("div", { class: "w-ledger-fill", style: `--w:${widthPct}%;--i:${i}` })),
                    ),
                    h(
                      "span",
                      { class: "w-ledger-val" },
                      b.calls > 0 ? b.calls.toLocaleString("en") : "—",
                      h("small", {}, b.calls > 0 ? `${b.sharePct}%` : "installed"),
                    ),
                  );
                }),
              )
            : h("p", { class: "w-body w-reveal", style: "--d:120ms" }, "Connect a brain on brains.ceo to start your list."),
        ),
      );
      return { el: slide };
    },

    /* 05 — QUESTIONS: Pure bookish white paper + pink-duotone thumbnails + pink highlighter swipe */
    () => {
      const cards = data.highlights.length
        ? data.highlights
        : data.topBrains
            .filter((b) => b.sampleQuestion)
            .slice(0, 3)
            .map((b) => ({ query: b.sampleQuestion, brainName: b.name, brainSlug: b.slug, at: null }));

      const slide = h(
        "article",
        { class: "w-slide w-s5" },
        h("p", { class: "w-label w-reveal", style: "--d:0ms" }, data.totals.calls > 0 ? "Themes & real queries" : "Themes in your brains"),
        h("h2", { class: "w-h w-reveal", style: "--d:50ms" }, data.totals.calls > 0 ? "What you kept asking." : "What you could ask next."),
        data.themes.length
          ? h(
              "div",
              { class: "w-s5-themes w-reveal", style: "--d:110ms" },
              data.themes.map((t) => h("span", { class: "w-theme-tag" }, t.label)),
            )
          : null,
        cards.length
          ? h(
              "div",
              { class: "w-quotes-list" },
              cards.map((item, i) => {
                const matched = brainBySlug.get(item.brainSlug) ?? { name: item.brainName, avatarUrl: null };
                return h(
                  "div",
                  { class: "w-quote-item", style: `--i:${i}` },
                  photoTile(matched, { hot: i === 0, cls: "w-quote-thumb" }),
                  h(
                    "div",
                    {},
                    h("p", { class: "w-quote-text" }, "“", h("mark", {}, item.query), "”"),
                    h(
                      "p",
                      { class: "w-quote-by" },
                      item.at ? `${item.brainName} · ${fmtIsoDate(item.at)}` : `${item.brainName} · try asking next`,
                    ),
                  ),
                );
              }),
            )
          : null,
      );
      return { el: slide };
    },

    /* 06 — WHEN YOU THINK + AI STACK: Flat #f7f7f7 typographic spread (zero cards, CSS-var SVG) */
    () => {
      const maxH = Math.max(1, ...data.hourlyActivity);
      const clockLines = data.hourlyActivity
        .map((val, hour) => {
          const angle = (hour / 24) * Math.PI * 2 - Math.PI / 2;
          const r1 = 38;
          const len = 8 + (val / maxH) * 26;
          const r2 = r1 + len;
          const x1 = 74 + Math.cos(angle) * r1;
          const y1 = 74 + Math.sin(angle) * r1;
          const x2 = 74 + Math.cos(angle) * r2;
          const y2 = 74 + Math.sin(angle) * r2;
          const isPeak = hour === data.peakHour && hasCalls;
          const stroke = isPeak ? "#ff0083" : val > 0 ? "currentColor" : "var(--s-line)";
          const opacity = isPeak ? "1" : val > 0 ? "0.55" : "1";
          const w = isPeak ? 4 : 2.2;
          return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${stroke}" stroke-opacity="${opacity}" stroke-width="${w}" stroke-linecap="round" />`;
        })
        .join("");

      const clockWrap = h("div", {});
      clockWrap.innerHTML = `<svg class="w-clock-svg" viewBox="0 0 148 148" aria-hidden="true">
        <circle cx="74" cy="74" r="32" fill="none" stroke="var(--s-line)" stroke-width="1"/>
        ${clockLines}
      </svg>`;

      const clients = data.clients.length ? data.clients : [{ name: "No client calls yet", calls: 0, sharePct: 100 }];

      const slide = h(
        "article",
        { class: "w-slide w-s6" },
        h("p", { class: "w-label w-reveal", style: "--d:0ms" }, "When & where you think"),
        h("h2", { class: "w-h w-reveal", style: "--d:60ms" }, data.chronotype.label + "."),
        h(
          "div",
          { class: "w-s6-grid w-reveal", style: "--d:130ms" },
          h(
            "div",
            { class: "w-s6-col" },
            h("p", { class: "w-label" }, "Peak hour (UTC)"),
            h(
              "div",
              { class: "w-clock-row" },
              clockWrap.firstElementChild,
              h(
                "div",
                {},
                h("div", { class: "w-peak-time" }, hasCalls ? fmtHour(data.peakHour) : "—"),
                h("p", { class: "w-body", style: "margin-top:8px" }, data.chronotype.note),
              ),
            ),
          ),
          h(
            "div",
            { class: "w-s6-col" },
            h("p", { class: "w-label" }, "AI clients"),
            h(
              "div",
              { class: "w-stack-rows" },
              clients.map((c, i) =>
                h(
                  "div",
                  { class: "w-stack-item" },
                  h("div", { class: "w-stack-head" }, h("b", {}, c.name), h("span", {}, `${c.sharePct}%`)),
                  h("div", { class: "w-stack-track" }, h("div", { class: "w-stack-fill", style: `--w:${c.sharePct}%;--i:${i}` })),
                ),
              ),
            ),
            data.totals.roundtableCalls > 0
              ? h("p", { class: "w-label" }, `Across ${plural(data.totals.roundtableCalls, "roundtable call", "roundtable calls")}`)
              : null,
          ),
        ),
      );
      return { el: slide };
    },

    /* 07 — ARCHETYPE: Flat #ffd6ea cover + 2x2 pink-duotone collage of your top 4 founders */
    () => {
      const arch = data.archetype;
      const collageBrains = data.topBrains.slice(0, 4);
      while (collageBrains.length < 4 && data.topBrains.length > 0) {
        collageBrains.push(data.topBrains[collageBrains.length % data.topBrains.length]);
      }

      const slide = h(
        "article",
        { class: "w-slide w-s7" },
        collageBrains.length
          ? h(
              "div",
              { class: "w-collage", "aria-hidden": "true" },
              collageBrains.map((b, i) =>
                photoTile(b, {
                  hot: i === 0 || i === 3,
                  cls: "w-curtain",
                  style: `--d:${80 + i * 75}ms`,
                }),
              ),
            )
          : null,
        h(
          "div",
          { class: "w-s7-copy" },
          h("p", { class: "w-label w-reveal", style: "--d:0ms" }, "Your 2026 archetype"),
          h("h2", { class: "w-h w-reveal", style: "--d:80ms" }, arch.title),
          h("p", { class: "w-body w-reveal", style: "--d:160ms" }, arch.verdict),
          h(
            "p",
            { class: "w-s7-meta w-reveal", style: "--d:230ms" },
            `${arch.rarity} · Member #${String(data.memberNumber).padStart(4, "0")}`,
          ),
        ),
      );
      return { el: slide };
    },

    /* 08 — HOURS TAPPED: Stark black statement + duotone filmstrip */
    () => {
      const hoursEl = h("div", { class: "w-s8-num w-reveal", style: "--d:40ms" }, "0h");
      const filmBrains = data.topBrains.slice(0, 5);
      const slide = h(
        "article",
        { class: "w-slide w-s8" },
        h("p", { class: "w-label w-reveal", style: "--d:0ms" }, "Primary sources tapped"),
        hoursEl,
        h("h2", { class: "w-h w-reveal", style: "--d:90ms" }, "of talks, condensed."),
        h(
          "div",
          { class: "w-s8-split w-reveal", style: "--d:160ms" },
          h(
            "div",
            { class: "w-s8-metric" },
            h("strong", {}, data.brainpower.totalSources.toLocaleString("en")),
            h("span", {}, "Primary sources searchable across the brains you used."),
          ),
          h(
            "div",
            { class: "w-s8-metric" },
            h("strong", {}, data.brainpower.longFormCount.toLocaleString("en")),
            h("span", {}, `Long-form talks, interviews & essays, plus ${data.brainpower.postCount.toLocaleString("en")} posts.`),
          ),
        ),
        filmBrains.length
          ? h(
              "div",
              { class: "w-s8-film", "aria-hidden": "true" },
              filmBrains.map((b, i) =>
                photoTile(b, { hot: i % 2 === 0, cls: "w-curtain", style: `--d:${220 + i * 55}ms` }),
              ),
            )
          : null,
      );
      let stopCounter = () => {};
      return {
        el: slide,
        onEnter: () => {
          stopCounter = animateCounter(hoursEl, Math.max(1, data.brainpower.hoursOfTalks), "h");
        },
        onExit: () => stopCounter(),
      };
    },

    /* 09 — COLLECTOR POSTER: Flat edge-to-edge poster with cropped pink-duotone portrait */
    () => {
      const posterPhoto = photoTile(hero ?? { name: "The Brains" }, {
        hot: currentEdition !== "paper",
        cls: "w-poster-photo",
      });

      const posterCard = h(
        "div",
        { class: "w-poster", dataset: { edition: currentEdition } },
        h(
          "div",
          { class: "w-poster-head" },
          h(
            "div",
            { class: "w-poster-title-col" },
            h("span", { class: "w-poster-kicker" }, `THE BRAINS · ${data.year}`),
            h(
              "div",
              {},
              h("div", { class: "w-poster-hero-name" }, hero ? hero.name : "The Brains"),
              h(
                "div",
                { class: "w-poster-hero-sub" },
                hero && hero.calls > 0 ? `#1 brain · ${plural(hero.calls, "ask", "asks")}` : `Member #${data.memberNumber}`,
              ),
            ),
          ),
          posterPhoto,
        ),
        h(
          "div",
          { class: "w-poster-body" },
          h(
            "ol",
            { class: "w-poster-list" },
            data.topBrains.slice(0, 5).map((b, i) =>
              h("li", {}, h("b", {}, `${i + 1}. ${b.name}`), h("span", {}, b.calls > 0 ? `${b.calls} asks` : "installed")),
            ),
          ),
          h(
            "div",
            { class: "w-poster-metrics" },
            h("div", {}, h("strong", {}, data.totals.calls.toLocaleString("en")), h("small", {}, "Questions")),
            h("div", {}, h("strong", {}, `${data.brainpower.hoursOfTalks}h`), h("small", {}, "Talks")),
            h("div", {}, h("strong", {}, data.clients[0]?.name?.split(" ")[0] ?? "MCP"), h("small", {}, "Client")),
          ),
          h(
            "div",
            { class: "w-poster-foot" },
            h("span", { class: "w-poster-arch" }, data.archetype.title),
            h("span", { class: "w-poster-url" }, "brains.ceo/wrapped"),
          ),
        ),
      );

      const editionButtons = Object.entries(POSTER_EDITIONS).map(([key, ed]) =>
        h(
          "button",
          {
            class: "w-edition-btn",
            type: "button",
            "aria-pressed": String(key === currentEdition),
            onclick: () => {
              currentEdition = key;
              posterCard.dataset.edition = key;
              posterPhoto.classList.toggle("is-hot", key !== "paper");
              editionButtons.forEach((btn, idx) => {
                btn.setAttribute("aria-pressed", String(Object.keys(POSTER_EDITIONS)[idx] === key));
              });
            },
          },
          h("span", { class: "w-edition-swatch", style: `background:${ed.swatch}` }),
          ed.label,
        ),
      );

      const downloadBtn = h(
        "button",
        {
          class: "w-share-btn is-primary",
          type: "button",
          onclick: async () => {
            downloadBtn.disabled = true;
            const label = downloadBtn.querySelector("span");
            label.textContent = "Rendering…";
            try {
              const blob = await renderPosterBlob(data, currentEdition);
              if (blob) {
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `brains-wrapped-2026-${currentEdition}.png`;
                a.click();
                setTimeout(() => URL.revokeObjectURL(url), 4000);
                label.textContent = "Saved PNG";
                setTimeout(() => (label.textContent = "Download PNG"), 1800);
              }
            } finally {
              downloadBtn.disabled = false;
            }
          },
        },
        svgIcon(CTRL_ICONS.download),
        h("span", {}, "Download PNG"),
      );

      const copyBtn = h(
        "button",
        {
          class: "w-share-btn",
          type: "button",
          onclick: async () => {
            const label = copyBtn.querySelector("span");
            try {
              const blob = await renderPosterBlob(data, currentEdition);
              if (blob && navigator.clipboard && window.ClipboardItem) {
                await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
                label.textContent = "Copied";
                setTimeout(() => (label.textContent = "Copy image"), 1800);
                return;
              }
            } catch {}
            label.textContent = "Use Download";
            setTimeout(() => (label.textContent = "Copy image"), 1800);
          },
        },
        icon("copy"),
        h("span", {}, "Copy image"),
      );

      const tweetLines = [
        `My 2026 Brains Wrapped:`,
        hero ? `#1 brain: ${hero.name} (${plural(hero.calls, "question", "questions")})` : null,
        `Archetype: ${data.archetype.title}`,
        `${data.totals.calls.toLocaleString("en")} cited questions across ${data.brainpower.hoursOfTalks}h of founder talks.`,
        ``,
        `https://brains.ceo/wrapped`,
      ]
        .filter((x) => x !== null)
        .join("\n");

      const xBtn = h(
        "a",
        {
          class: "w-share-btn",
          href: `https://x.com/intent/tweet?text=${encodeURIComponent(tweetLines)}`,
          target: "_blank",
          rel: "noopener",
        },
        icon("x"),
        h("span", {}, "Share on X"),
      );

      const replayBtn = h(
        "button",
        {
          class: "w-share-btn",
          type: "button",
          style: "grid-column: 1 / -1",
          onclick: () => onReplay(),
        },
        svgIcon(CTRL_ICONS.replay),
        h("span", {}, "Replay from start"),
      );

      const slide = h(
        "article",
        { class: "w-slide w-s9" },
        h("div", { class: "w-reveal", style: "--d:0ms" }, posterCard),
        h(
          "div",
          { class: "w-share-col w-reveal", style: "--d:100ms" },
          h("p", { class: "w-label" }, "Brains Wrapped · 2026"),
          h("h2", { class: "w-h" }, "Save your 2026 card."),
          h("p", { class: "w-body" }, "Pick a color plate and export a 1080×1350 PNG for X or LinkedIn."),
          h("div", { class: "w-editions", role: "group", "aria-label": "Card edition" }, editionButtons),
          h("div", { class: "w-share-actions" }, downloadBtn, copyBtn, xBtn, replayBtn),
        ),
      );
      return { el: slide };
    },
  ];
}

/* ---------- Story Deck Controller ---------- */
class WrappedTheatre {
  constructor() {
    this.stage = $("#wrapped-stage");
    this.progress = $("#w-progress");
    this.mount = $("#w-slide-mount");
    this.viewport = $("#w-viewport");
    this.counter = $("#w-slide-counter");
    this.demoPill = $("#w-demo-pill");
    this.pauseBtn = $("#w-pause-btn");
    this.closeBtn = $("#w-close-btn");
    this.prevBtn = $("#w-prev-btn");
    this.nextBtn = $("#w-next-btn");
    this.live = $("#w-live");

    this.slides = [];
    this.index = 0;
    this.activeCleanup = () => {};
    this.paused = false;
    this.holdPaused = false;
    this.elapsed = 0;
    this.lastTick = 0;
    this.raf = null;
    this.isOpen = false;

    this.pauseBtn.replaceChildren(svgIcon(CTRL_ICONS.pause));
    this.closeBtn.replaceChildren(svgIcon(CTRL_ICONS.close));
    this._bindEvents();
  }

  _bindEvents() {
    this.prevBtn.addEventListener("click", () => this.go(this.index - 1, -1));
    this.nextBtn.addEventListener("click", () => this.go(this.index + 1, 1));
    $("#w-tap-prev").addEventListener("click", () => this.go(this.index - 1, -1));
    $("#w-tap-next").addEventListener("click", () => this.go(this.index + 1, 1));
    this.pauseBtn.addEventListener("click", () => this.togglePause());
    this.closeBtn.addEventListener("click", () => this.close());

    window.addEventListener("keydown", (e) => {
      if (!this.isOpen) return;
      if (e.key === "Escape") {
        e.preventDefault();
        this.close();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        this.go(this.index + 1, 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        this.go(this.index - 1, -1);
      } else if (e.key === " " && e.target === document.body) {
        e.preventDefault();
        this.togglePause();
      }
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) this.lastTick = 0;
    });

    // Horizontal swipe with velocity commit + boundary friction
    let startX = 0;
    let startY = 0;
    let startT = 0;
    let dragging = false;
    let axis = null;

    this.viewport.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, a, input")) return;
      startX = e.clientX;
      startY = e.clientY;
      startT = performance.now();
      dragging = true;
      axis = null;
      this.holdPaused = true;
    });

    this.viewport.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!axis && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
        axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      }
      if (axis === "x" && !REDUCED_MOTION.matches) {
        const atEdge = (this.index === 0 && dx > 0) || (this.index === this.slides.length - 1 && dx < 0);
        this.mount.style.transform = `translateX(${(atEdge ? dx * 0.25 : dx * 0.45).toFixed(1)}px)`;
      }
    });

    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      this.holdPaused = false;
      this.mount.style.transform = "";
      if (axis === "x") {
        const dx = e.clientX - startX;
        const dt = Math.max(1, performance.now() - startT);
        if (Math.abs(dx) >= TIMING.swipeThresholdPx || Math.abs(dx) / dt > TIMING.swipeVelocity) {
          if (dx < 0 && this.index < this.slides.length - 1) this.go(this.index + 1, 1);
          else if (dx > 0 && this.index > 0) this.go(this.index - 1, -1);
        }
      }
    };

    this.viewport.addEventListener("pointerup", endDrag);
    this.viewport.addEventListener("pointercancel", endDrag);
  }

  togglePause() {
    this.paused = !this.paused;
    this.pauseBtn.setAttribute("aria-pressed", String(this.paused));
    this.pauseBtn.setAttribute("aria-label", this.paused ? "Resume auto-advance" : "Pause auto-advance");
    this.pauseBtn.replaceChildren(svgIcon(this.paused ? CTRL_ICONS.play : CTRL_ICONS.pause));
    this.lastTick = 0;
  }

  open(data) {
    this.demoPill.hidden = !data.isDemo;
    this.slides = buildSlides(data, { onReplay: () => this.go(0, -1) });

    this.progress.replaceChildren(
      ...this.slides.map((_, i) =>
        h(
          "button",
          {
            class: "w-prog-seg",
            type: "button",
            role: "tab",
            "aria-label": `Go to slide ${i + 1} of ${this.slides.length}`,
            onclick: () => this.go(i, i >= this.index ? 1 : -1),
          },
          h("span", { class: "w-prog-fill" }),
        ),
      ),
    );

    this.isOpen = true;
    this.paused = false;
    this.pauseBtn.setAttribute("aria-pressed", "false");
    this.pauseBtn.replaceChildren(svgIcon(CTRL_ICONS.pause));
    document.body.classList.add("wrapped-open");
    this.stage.hidden = false;
    this.stage.classList.remove("is-closing");
    requestAnimationFrame(() => requestAnimationFrame(() => this.stage.classList.add("is-open")));

    this.go(0, 1);
    this._startTimer();
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this._stopTimer();
    this.activeCleanup();
    document.body.classList.remove("wrapped-open");

    if (REDUCED_MOTION.matches) {
      this.stage.classList.remove("is-open");
      this.stage.hidden = true;
      showStep("email", -1);
      return;
    }
    this.stage.classList.add("is-closing");
    this.stage.classList.remove("is-open");
    setTimeout(() => {
      this.stage.classList.remove("is-closing");
      this.stage.hidden = true;
      showStep("email", -1);
    }, 200);
  }

  go(nextIndex, direction = 1) {
    if (nextIndex < 0 || nextIndex >= this.slides.length) return;
    this.activeCleanup();
    this.index = nextIndex;
    this.elapsed = 0;
    this.lastTick = 0;

    this.stage.dataset.plate = SLIDE_PLATES[this.index] ?? "paper";

    [...this.progress.children].forEach((seg, i) => {
      const fill = seg.querySelector(".w-prog-fill");
      seg.setAttribute("aria-selected", String(i === this.index));
      if (i < this.index) {
        seg.dataset.state = "done";
        fill.style.transform = "scaleX(1)";
      } else if (i === this.index) {
        seg.dataset.state = "active";
        fill.style.transform = this.index === this.slides.length - 1 ? "scaleX(1)" : "scaleX(0)";
      } else {
        seg.dataset.state = "todo";
        fill.style.transform = "scaleX(0)";
      }
    });

    const rendered = this.slides[this.index]();
    rendered.el.classList.add(direction >= 0 ? "enter-forward" : "enter-back");
    this.mount.replaceChildren(rendered.el);
    this.viewport.scrollTop = 0;

    const readyTimer = setTimeout(() => rendered.el.classList.add("is-ready"), 40);
    rendered.onEnter?.();

    this.activeCleanup = () => {
      clearTimeout(readyTimer);
      rendered.onExit?.();
    };

    this.counter.textContent = `${String(this.index + 1).padStart(2, "0")} / ${String(this.slides.length).padStart(2, "0")}`;
    this.prevBtn.disabled = this.index === 0;
    this.nextBtn.disabled = this.index === this.slides.length - 1;
    this.live.textContent = `Slide ${this.index + 1} of ${this.slides.length}`;
  }

  _startTimer() {
    this._stopTimer();
    const tick = (now) => {
      if (!this.isOpen) return;
      const isLast = this.index === this.slides.length - 1;
      const shouldRun = !this.paused && !this.holdPaused && !document.hidden && !isLast && !REDUCED_MOTION.matches;
      if (shouldRun) {
        if (this.lastTick) this.elapsed += now - this.lastTick;
        this.lastTick = now;
        const pct = Math.min(1, this.elapsed / TIMING.slideDurationMs);
        const activeFill = this.progress.children[this.index]?.querySelector(".w-prog-fill");
        if (activeFill) activeFill.style.transform = `scaleX(${pct.toFixed(4)})`;
        if (pct >= 1) this.go(this.index + 1, 1);
      } else {
        this.lastTick = 0;
      }
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  _stopTimer() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = null;
  }
}

/* ---------- Gate Controller ---------- */
mountChrome();
const theatre = new WrappedTheatre();

const STEPS = ["email", "code", "not-found", "unlocking"];
let currentEmail = "";
let resendTimer = null;

function showStep(name, direction = 1) {
  for (const s of STEPS) {
    const el = $(`#step-${s}`);
    const active = s === name;
    el.hidden = !active;
    if (active) el.classList.toggle("from-left", direction < 0);
  }
}

function errorMessage(body) {
  return (
    {
      invalid_email: "That email doesn't look right.",
      rate_limited: `Too many tries. Wait ${body.retryAfter || 30} seconds and try again.`,
      invalid_code: `That code isn't right.${body.attemptsLeft != null ? ` ${body.attemptsLeft} attempts left.` : ""}`,
      expired: "That code expired. Send a new one.",
      email_failed: "We couldn't send the email right now. Try again in a minute.",
      no_database: "No database is connected locally. Use Preview a sample below.",
    }[body?.error] || "Something went wrong. Try again."
  );
}

async function postJson(path, payload) {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, body };
}

function startResendCooldown() {
  const btn = $("#w-resend");
  let left = 30;
  clearInterval(resendTimer);
  btn.disabled = true;
  btn.textContent = `Resend in ${left}s`;
  resendTimer = setInterval(() => {
    left--;
    if (left <= 0) {
      clearInterval(resendTimer);
      btn.disabled = false;
      btn.textContent = "Send a new code";
    } else {
      btn.textContent = `Resend in ${left}s`;
    }
  }, 1000);
}

async function requestWrappedCode(email) {
  currentEmail = email.trim();
  const submitBtn = $("#w-email-submit");
  const errEl = $("#w-email-error");
  errEl.textContent = "";
  submitBtn.disabled = true;

  try {
    const r = await postJson("/api/wrapped/request-code", { email: currentEmail });
    if (r.ok) {
      $("#w-sent-to").textContent = currentEmail;
      $("#w-code").value = "";
      $("#w-code-error").textContent = "";
      showStep("code", 1);
      $("#w-code").focus();
      startResendCooldown();
      return;
    }
    if (r.body?.error === "not_a_user") {
      $("#w-missing-email").textContent = currentEmail;
      showStep("not-found", 1);
      return;
    }
    showStep("email", -1);
    errEl.textContent = errorMessage(r.body);
  } catch {
    errEl.textContent = "Network error. Check your connection and try again.";
  } finally {
    submitBtn.disabled = false;
  }
}

async function verifyWrappedCode() {
  const code = $("#w-code").value.replace(/\D/g, "");
  const submitBtn = $("#w-code-submit");
  const errEl = $("#w-code-error");
  errEl.textContent = "";
  if (code.length !== 6) {
    errEl.textContent = "Enter the 6-digit code from your email.";
    return;
  }
  submitBtn.disabled = true;

  try {
    const r = await postJson("/api/wrapped/verify", { email: currentEmail, code });
    if (!r.ok) {
      errEl.textContent = errorMessage(r.body);
      submitBtn.disabled = false;
      return;
    }
    openWithHandoff(r.body);
  } catch {
    errEl.textContent = "Network error. Try again.";
  } finally {
    submitBtn.disabled = false;
  }
}

function openWithHandoff(wrappedData) {
  showStep("unlocking", 1);
  const delay = REDUCED_MOTION.matches ? 40 : TIMING.handoffMs;
  setTimeout(() => theatre.open(wrappedData), delay);
}

async function launchDemo() {
  const btns = [$("#w-demo-btn"), $("#w-demo-btn-2")].filter(Boolean);
  btns.forEach((b) => (b.disabled = true));
  try {
    const res = await fetch("/api/wrapped/demo");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    openWithHandoff(await res.json());
  } catch {
    $("#w-email-error").textContent = "Couldn't load the sample. Refresh and try again.";
  } finally {
    btns.forEach((b) => (b.disabled = false));
  }
}

/* ---------- Gate Events ---------- */
$("#wrapped-email-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const val = $("#w-email").value.trim();
  if (!val) {
    $("#w-email-error").textContent = "Enter your email address first.";
    $("#w-email").focus();
    return;
  }
  requestWrappedCode(val);
});

$("#wrapped-code-form").addEventListener("submit", (e) => {
  e.preventDefault();
  verifyWrappedCode();
});

$("#w-code").addEventListener("input", () => {
  const digits = $("#w-code").value.replace(/\D/g, "").slice(0, 6);
  if ($("#w-code").value !== digits) $("#w-code").value = digits;
  if (digits.length === 6) verifyWrappedCode();
});

$("#w-resend").addEventListener("click", () => {
  if (currentEmail) requestWrappedCode(currentEmail);
});

$("#w-change-email").addEventListener("click", () => {
  showStep("email", -1);
  $("#w-email").focus();
  $("#w-email").select();
});

$("#w-try-another").addEventListener("click", () => {
  showStep("email", -1);
  $("#w-email").focus();
  $("#w-email").select();
});

$("#w-demo-btn").addEventListener("click", launchDemo);
$("#w-demo-btn-2").addEventListener("click", launchDemo);

/* ---------- 3x3 Pink-Duotone Contact Sheet on Gate ---------- */
async function mountContactSheet() {
  try {
    const res = await fetch("/api/brains");
    if (!res.ok) return;
    const all = await res.json();
    const featured = [
      "steve-jobs",
      "alex-hormozi",
      "paul-graham",
      "dhh",
      "peter-thiel",
      "mrbeast",
      "jensen-huang",
      "garry-tan",
      "elon-musk",
    ];
    const picked = featured.map((s) => all.find((b) => b.slug === s)).filter(Boolean);
    const nine = [...picked, ...all.filter((b) => !picked.includes(b))].slice(0, 9);
    const hotIndices = new Set([0, 4, 8]);
    $("#gate-sheet").replaceChildren(
      ...nine.map((b, i) => photoTile(b, { hot: hotIndices.has(i), cls: "w-contact-tile", style: `--i:${i}` })),
    );
  } catch {}
}

mountContactSheet();

/* ---------- Handle the email typed into the top-bar banner, and ?demo=1 ---------- */
const queryParams = new URLSearchParams(location.search);
let prefillEmail = "";
try {
  prefillEmail = sessionStorage.getItem("brains.wrapped26.email") ?? "";
  sessionStorage.removeItem("brains.wrapped26.email"); // once only, so a refresh doesn't send another code
} catch {}
if (queryParams.get("demo") === "1") {
  launchDemo();
} else if (prefillEmail) {
  $("#w-email").value = prefillEmail;
  requestWrappedCode(prefillEmail);
}
