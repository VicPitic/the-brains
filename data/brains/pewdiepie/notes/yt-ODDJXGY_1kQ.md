## Why PewDiePie trained his own model, Ajax, for the Odysseus harness

- Ajax is a fine-tuned AI model, named after the cleaner spray, built to work inside Odysseus. Odysseus is his project for making it easier to run local AI.
- Ajax can browse the web, do private searches, sort inboxes, write emails, and manage calendar and to-do notes inside Odysseus. He says it works "9 out of 10 times".
- His motivation: many problems and fears people have with AI can be solved by running it locally. People kept running poor local models with Odysseus, so he decided to train his own. That way, when someone has an issue, he can fix it.
- Ajax is deliberately a very small model. He first planned a much bigger one, then realized nobody could run it, and the goal was to give everyone access to local AI and the fun of it without the hassle.
- He calls it version one and says it still has a way to go. A bigger update to Odysseus and Ajax is coming.
- Odysseus has open-source maintainers and accepts contributions. He says "Anyone is able to do that."

## Why he argues for small, task-specific local models

- He does napkin math on frontier models, which are rumored to be one-trillion-parameter models. He roughly estimates 27 copies of his computer to run one instance, and about 150 houses' worth of electricity.
- His conclusion: it makes no sense to "poke that giant beast" just to check an email. He strongly believes in "the small model trained for a specific harness."
- Good uses: searching, researching, browsing, and saving time going through a lot of information.
- Bad uses: replacing creativity or thinking. He says it is for "getting information to you quickly."
- Privacy: Odysseus is "privately first". It collects no data at all, and he notes that even open-source projects often collect user data.

## Getting training data when you refuse to collect user data

- Because Odysseus collects nothing, he had no data to train on. His idea was to ask users to donate data instead of taking it.
- First attempt: he simply asked. Nobody responded.
- Second attempt: he assumed the problem was friction and spent a few days building data.pewdiepie.com, the easiest submission flow he could imagine. Still no submissions.
- Third attempt: he added tutorials, assuming his explanation was the problem. Still nobody submitted.
- He framed this as one of the most disappointing moments in a long time, joking that he was close to tears.
- He then turned to synthetic "seed data" generated from a stronger model, which led to the OpenAI problems below.

## Distillation, OpenAI bans, and the terms-of-service line

- Distilling means training a small model on a larger model's outputs. He had done a project like this before and wanted to distill a little from OpenAI's model, which he says he loves.
- The obstacle: OpenAI hides its reasoning tokens (the chain of thought). He mentions a study that extracts them via the API, but jokes that doing so is against the terms of service and he "would never do that."
- OpenAI banned him twice. The first ban he contested, and he was unbanned. After he ran the model again to create seed data, he was banned a second time.
- He is sarcastic about big tech: "These giant tech companies, they worked hard stealing all of our data to make their AI machines."
- His closing advice on this: "do not distill Open AI's model."

## De-censoring a model with ablation

- His framing: de-censoring is "removing its ability to say no," which he admits is "a little cursed."
- The method he used is an open-source program he calls Holic (transcript spelling; the tool name is uncertain).
- How it works:
  - Feed the model many prompts it would refuse.
  - Identify the parts of the weights tied to refusal. These are spread across the model, not in one spot.
  - Ablate (remove) them.
- Trade-off: the more you remove, the more "brain damage" the model suffers. Ajax v1 "may got a little brain damage."
- He needs a dataset of "cursed" questions to do this. The upside is that he controls what the model gets de-censored on.
- Where he drew the line: no causing harm to other people or to yourself, which he says goes against his personal philosophy. He notes many uncensored models already exist, so he doesn't think it matters much that this one is, and he asks people to use it "cautiously and responsibly."

## Improving the model with GRPO

- After the first version he started running GRPO (reinforcement learning), which he describes as a more interactive way of teaching the model.
- Setup: the model runs the same task 16 times. If it solves the task even once in 16, that run is valuable training data and gets reinforced. The model teaches itself to improve.
- Learning is best when the task is sometimes solved, not never and not always. Simple tasks alone won't improve the model.
- Timeline: he says he has been running it for 4 weeks, then corrects himself to the past 10 days.
- On day four he ran out of tasks that fit the criteria and had to quickly synthesize more.
- Progress was uneven: it improved, flatlined, then improved again.
- Remaining steps before release: run the ablation again, quantize, and benchmark to make sure nothing was lost.
- He admits the video was supposed to go up about 2 months earlier and that he can't stop tinkering. He spent 8 weeks "doing the don'ts over and over," and used a countdown timer to force the release.

## Why he still says to learn to code in the age of AI

- He learns new things for fun and has tried many learning programs. Many feel like "fake dopamine hit learning" and others are too dry. He says boot.dev (a sponsor) strikes the balance, where it's not always easy "but that's kind of the point."
- He used boot.dev's Linux course, and says that after using Linux for so long he is surprised when he sees people still using Windows.
- He also took the GitHub course taught by ThePrimeagen. He dislikes GitHub but needs it for Odysseus.
- What pushed him to take it: a panic attack where he didn't understand what he was doing, the repo became a mess, and he nearly deleted Odysseus. He wishes he had done the course sooner and now feels much more confident.
- His argument against "AI writes code, so why learn?": companies need people who can read and understand code, and fundamentals matter more than ever. Developers use AI but "you still need to understand and be able to read and think like an engineer yourself."
- General principle: "AI should not replace you learning new things or thinking for yourself." Once you have the basics, "that's when you can start accelerating."
