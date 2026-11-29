## Building a multi-GPU local AI rig as a learning project

- PewDiePie frames the build as the next step after building his first gaming PC, installing Linux, writing his first line of code, and self-hosting: "In order to successfully ascend, I need more compute."
- Core specs: Asus Pro WS motherboard, AMD Threadripper 7975, 96 GB of RAM (he says that is only half of what he needs), and two PSUs (130 W is mentioned in the spec rundown).
- GPUs: he settled on RTX 4000 cards with 20 GB of VRAM each. They are not exciting alone, but "if you get seven of them, then it gets interesting."
- GPU prices were bad everywhere (Japan, Sweden, Italy). He wrote a script to scan the market for GPUs, but the bot returned gibberish URLs that turned out to be anti-bot measures: "I am the problem that I'm trying to solve."
- He ended up with eight GPUs, and the rig runs as one unit. His own verdict: "I have eight working GPUs without losing speed... without spending a billion dollars."
- He named the machine Odysseus, after the Iliad translation "Odysseus, the Always Thinking" (the Iliad is one of his favorite books). He says the name fits because the machine is cursed and "took a long time to get home in the end."

## The case for local compute over cloud

- His script to justify the cost: a build like this "replaces the need for cloud computation."
- The math he gives: about $2 per GPU-hour, times seven GPUs, running 8 hours a day for 6 months, comes to around $20,160 in cloud rental.
- Benefits he lists for self-hosting:
  - Full privacy.
  - No risk of being throttled.
  - No one can ban you for what you generate.
- The video is part comedy, and he says "it is not about how much it cost, but how much it saves."

## Building a custom open-air case from aluminum extrusions

- He rejected a mini-ITX case after his first build. Millimeter differences made parts incompatible, and changing a GPU later meant the case no longer fit. His view: "parts should be interchangeable."
- He switched to an open-air case for space and airflow. He accepts dust ("it's breathing the same air I'm breathing") and says he doesn't want to put "spaceship hardware into a shoe box."
- He built his own case for the first time from 3030 aluminum extrusions, bought from a local Japanese company. Reasons: strong, lightweight, relatively cheap.
- Process:
  - Tested layouts and made a 3D model of the pieces first.
  - Tapped his own screw holes (he had never done it and was bad at it at first; the motherboard needed more precision than he had, so he changed method).
  - Used fan mounts to hold the PSUs because proper PSU holders would take too long to ship to Japan.
  - Made custom GPU brackets after the bought ones didn't fit.
  - Staggered the GPUs one down, one up, and so on, instead of stacking them "like a giant GPU cheeseburger," so they get airflow.
- He rebuilt the layout several times (at least version three, heading for four) because he kept finding better arrangements. He says a build like this "deserves a proper thought and attention."
- Aluminum is easy to work with once you get the hang of it, because you can move anything around.

## Troubleshooting lessons from the build

- Wrong screw sizes (M4 vs M5, needing something in between) and too few standoffs stalled progress repeatedly. He had five standoffs and needed five more.
- Mounting the CPU cooler: he didn't tighten it enough, fearing he would kill the expensive CPU. The machine would not boot because it didn't detect the cooler, and it took him a long time to find.
- Many GPUs didn't show up. He suspected the motherboard, but the cause was cables that weren't fully clicked in, which he calls "the biggest noob mistake ever."
- He chose Ubuntu this time for better driver compatibility, because he didn't want to install Arch "for the fifth time this year."
- He read the instructions this time to avoid his first build's mistakes, and says it made no difference. He also forgot to peel protective stickers.
- Summary of the experience: "Nothing was smooth. Nothing."

## Tensor parallelism and getting from six to eight GPUs

- He learned that tensor parallelism only works in powers of two. Six GPUs can't run TP6, but four can run TP4.
- The sensible option was selling two GPUs and running Llama 3 70B (70 billion parameters), offloading some to system RAM.
- He did the opposite and bought two more, citing the gambler's fallacy: "I have gone this far. I'm not going to stop now."
- The double PSU turned out to be a good choice, since the board had no more PCIe room for a second one and he needed that power headroom.
- His board has seven slots, so he planned PCIe bifurcation (splitting one slot into two) to fit eight GPUs. The alternative was a server-grade motherboard at about $5,000 plus a new CPU.
- Final result: TP8 works with all eight GPUs.

## Solving the bifurcation problem with community help

- His Asus board didn't support 8x8 bifurcation in its BIOS, even though other boards do.
- Options he weighed:
  - Active bifurcation cards, which cost about $500 to $600 and had to ship to Japan (roughly 2 more weeks).
  - Cheap Chinese cards with vague fine print about Gen 4 vs Gen 3 speed. He didn't want to risk it: "It either is or isn't."
- He found a forum thread where others had the same complaint. One user said he had gotten a BIOS from Asus. Asus never replied to PewDiePie, but the user sent him the BIOS.
- He checked the user's profile, judged him genuine, and flashed it. The light blinked for a long time and he was stressed, but it booted and 8x8 bifurcation worked.
- His takeaway: it worked "by the kindness of a random stranger online and a lot of perseverance."

## Results and mindset about hard tech projects

- Before the build he worried about three things, and all turned out better than feared:
  - Noise: barely audible.
  - Power: he vastly overestimated it; the GPUs idle at 150 watts total, which he calls "nothing."
  - Heat: the open-air case and staggered GPU layout work fine.
- He had no specific use planned: "What am I going to do with that? I don't know. I just set this goal for myself because I knew it could be done."
- His philosophy: "Tech stuff is like Dark Souls." The difficulty is imaginary and self-imposed, and overcoming it is what makes it fun.
- He planned to contact an electrician about the power draw and to go solar.
