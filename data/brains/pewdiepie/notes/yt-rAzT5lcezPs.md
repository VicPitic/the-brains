## Why PewDiePie built Odysseus, a self-hosted AI workspace

- Odysseus is a free AI workspace he released on 2026-06-15. He describes it as "Claude and ChatGPT's web UI, but self-hosted." No tracking, no subscriptions.
- It grew out of his self-hosting hobby. Self-hosting AI felt "so powerful," like living in a sci-fi universe. The models that run at home were amazing, but the interface was the problem.
- The self-hosted UIs he tried lacked what makes paid subscriptions good: memory, deep research, an agent, and simple integrations like webhooks. He spent about two days trying to integrate webhooks alone.
- He started as a meme, making the computer code itself. He never planned to release it, but at some point it got good enough that he preferred it to the paid tools.
- He says he hates everything in this project's context (the AI world it responds to), and would make it all go away if he could.
- He shipped it free and wants others to help keep building it, with a condition: contributions should be "meaningful changes, not just comma comma doctors." He says it will never cost money.
- Limits: no Windows or Mac port. He leaves that to someone else. The mobile version was "hell to make feel good" but is now pretty good.

## Privacy and self-hosting as a principle

- His core observation: the more you share with AI (preferences, past experiences, workflow, documents, computer access), the better it works. But the more you share, the more of yourself you hand to big tech companies.
- Deleting your data from a provider means finding the specific page and hoping they follow through. He thinks you probably shouldn't hand it over in the first place.
- Self-hosting, or using any model through an API from your own workspace, means "all your data is yours, as it should be."
- He says it's about the principle, not secrets. Even if you don't care about private data, companies abuse it: address, phone number and relatives are stored and traded, which he links to spam calls and scams.
- He says companies have leaked data repeatedly and can't be trusted with it.
- For data already out there, he points out you have the right to have it deleted, but doing it yourself takes hundreds of hours. (This was in the sponsor segment for Incogni, so treat it as context, not a core recommendation.)
- He frames the project as "the war on big tech has just begun."

## AI as a tool, not a replacement for his own work

- His stated approach: "I don't want AI to do the work for me or replace the work. I want to do it and it can help if I wanted to."
- Document editor (idea borrowed from Collan, a tool he found really good but could not type in): AI writes files live so he can review them, but he types the text himself. AI "types terribly" and "sounds like AI immediately."
- He then uses AI for fixing formatting and spelling, or fact-checking a passage.
- Built-in search lets him look things up without tabbing out to Google. Search for AI can be costly, so a free, private one matters to him.
- On email replies, he says he doesn't think AI should write your emails, but sometimes it's nice, and he walked that back a little ("I take it back").
- Overall: "it's a tool and it's not meant to replace what I'm doing."

## The agent and how he built it

- He integrated an agent by taking OpenCode, which he calls "really good."
- His explanation of an agent: you give AI the chance to run on your computer. It can download, run, create and edit files and browse the web.
- Example task from the day before: he asked it to transcribe a video file. It found the file on his other computer, converted the format, ran Whisper to transcribe the audio, and sent the transcript back. He calls that a medium-difficulty task.
- The agent is self-evolving. The first run of a task may be harder, then it writes itself its own instructions so the next run is quicker.
- It extracts memories from conversations, so the more he uses it the better it understands him. He finds reading the memories jarring because they are so personal, and is glad he owns that file instead of a tech company.
- He notes a basic AI query can reveal a lot about you to a company.
- He says he read Max Tegmark's book years ago, and its hypothetical doomsday AI scenario sounds exactly like an AI agent.

## Email: local AI triage so he doesn't live in his inbox

- Motivating story: about 10 years ago, on a holiday in Japan, his accountant emailed asking for a signature by the next day or he'd pay a penalty. His thought then was "great thing that I check my email so frequently." He says no one should have to think that: "We should not live like this."
- He built an email client (he didn't want to, but it was easier). A local AI reads the emails, so no information is given away, and flags what is urgent.
- The goal: do whatever he wants all week and reply to emails when it feels like time, not out of fear of missing something.
- Auto reply: for a question the sender could have answered with a basic search, the agent already did the search and drafted the reply. He clicks auto reply, reviews it, and sends. Review before sending is part of the workflow.
- It also does basic summaries.

## Deep research, search, and other built-in tools

- Deep research: he borrowed the approach from Tongyi Labs (a Chinese lab) and says he improved it a lot. It has a visual version, and you can chat about the results and ask follow-ups.
- Uses it for buying decisions: he doesn't want to read through a pile of pages online, so the AI does it.
- Other features: calendar, to-do notes (he says he copy-pasted Google Keep), custom characters to chat with, group chats with them (which he found a bit sad), and themes.
- Scheduled tasks: he can ask it to summarize emails and give a calendar update at 7:00 a.m. every Monday.
- Minimalism rationale: "I'm an epic minimalist, everything is in one place." He doesn't have to integrate separate tools, and it just works.

## Cookbook: making self-hosting AI easier without hiding the magic

- Cookbook is the part of Odysseus that handles model setup. It exists because self-hosting has too much jargon and too many variables (BF16, FP8, AWQ).
- It downloads models and scans your hardware to answer the hardest question: what can actually run on this computer? It gives a score, and his advice is "just go with the score." He found amazing models through it.
- It can serve a model directly and adds the endpoint to Odysseus automatically. He remembers endpoint mistakes (like forgetting a "/v1" suffix, or "model" versus "models") being a real pain.
- He admits it doesn't solve all pain of self-hosting, but makes it a lot easier.
- Philosophy: other tools are simpler, but "they make it too simple. You miss out on the magic."

## Building his own image editor to replace Photoshop

- He tried to replace Photoshop and says he has not found a solution. After 20 years of daily use, the key commands and locations are too ingrained.
- So he built his own image editor inside Odysseus. He says it's in a "good enough" state, not pretending it's great, but better for his use.
- Features: AI paint and background removal. He used to make thumbnails by tracing with the path tool every day, and now a button does it.
- He started building it because he was already using the workspace for himself, and shares it because he wants it good for his own use first.
