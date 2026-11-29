## Maxing out a multi-GPU home computer: the obsession and its limits

- PewDiePie bifurcated the PCIe lanes again to fit 10 GPUs, and added a 4090 (rated around 475 watts) which he undervolts. He says the performance loss is negligible, "the last couple percentages".
- The build costs roughly 20,000, which he calls relatively cheap for running AI.
- He admits a habit: setting a goal "without any regard for is this a good idea? Do I really want to do this? What is the point of doing this?" Maxing out the computer became "a weird obsession".
- His later conclusion undercuts the build: "you don't need this beast computer to run AI at all. It's all about the tool set you give it."

## Folding proteins with spare compute

- He runs protein folding simulations overnight on the machine. Scientists need them to study diseases, and they take a lot of computing power that volunteers can share.
- He first assumed it might be a scam, then looked into it and says it is "100% legit" and has been around a long time. Nobody pays him to promote it.
- He started a team so viewers can join; team number 1066966. A strong computer isn't needed.
- His pitch: it's a cool flex that your computer supported cancer or Alzheimer's research. He suggests spending 30 minutes setting it up and says he is aiming for the top 0.1%, mostly for the leaderboard fun.

## Finding the biggest model that fits, step by step

- He asked an AI which model he could run. It suggested Llama 70B, which ran easily on four GPUs, so he had not maxed out.
- He worked out that about 120 billion parameters was the ceiling. Bigger models are generally better, but "not at all a rule".
- OpenAI released an open-source 120B model just as he was complaining. It felt "exactly like ChatGPT" but very fast, and it also ran on four GPUs.
- He then tried a 235B Qwen model (a Chinese model). It would not run at first, and even once running he lacked memory to use it. Getting it working:
  - He set it to spread the load equally across GPUs.
  - He used an optimized quant.
  - He doubled the context step by step (16,000, 32,000, 64,000) up to about 100,000 tokens, "practically a book".
- He deploys with vLLM. Each setup needs its own "little cookbook" of parameters, and loading takes a long time.
- Another AI kept telling him it wouldn't work while he troubleshot. He ignored it and tested anyway.

## Building his own self-hosted AI web UI

- A self-hosted model has no search, memory or functions by default, so he built a custom web UI and had the AI help write the features. He saw a model write code locally and offline and found it both humbling and cool. He still values learning to program, because it "takes up so much focus of your brain".
- Features he added: search, memory, RAG, audio, YouTube video summaries, and deep research.
- Deep research expands its knowledge over several rounds, analyzing what it found and choosing which forks to follow. He adapted code from a Chinese lab and wants more on-screen feedback while it searches.
- Raw output reached 216 tokens per second.
- Search fixes hallucination: asked about him with no search, the model invented facts, but with search it was accurate.
- Design principle: private and able to run for free, with privacy-respecting search and free options. He dislikes self-hosting guides that make you "put your API here and then another API here" and says "You can't just API your way out of everything." He would like to share the UI publicly.

## Why he self-hosts: memory and privacy

- He sees memory as the biggest reason to self-host. Cloud AI remembers things about you that you may not want it to.
- He argues that deleting a chat does not delete the data. He found out by accident while canceling a subscription: the provider collects and trains on your data even after deletion, and there is a separate place to request real deletion.
- He fell into two linked rabbit holes, online privacy and self-hosting AI, which tie into his de-Googling video.
- Test: he gave his own AI his Google data through RAG and forgot he had done it. Asked "who am I?", it returned his name, address and a phone number in 0.37 seconds. Because it was local, it felt okay. He notes Google has long done the same, but hearing it from AI feels wrong.
- He recommends a VPN as part of the privacy stack, and says he has paid for his own for years.

## Experiments: the council, the swarm and small models

- Council: eight GPUs run the same model, each as a council member with a different personality. They answer and vote, and the best answer wins.
- Only a few members were useful. He auto-generated replacements, then threatened deletion for low performers. This backfired: the members' logs complained about the "sick game" and they voted strategically against him. He fixed it by swapping in a dumber model, not by deleting anyone.
- Swarm: he realized he can run many AIs on one GPU, not one per GPU, so he ran 64 at once. It was great for data collection but overloaded his web UI.
- Small models (about 2B parameters) can run on most computers, even phones, slowly. They hallucinate because they store little knowledge, but with search and RAG they become fast information tools. He thinks that is what AI is good for.
- Small models can't handle coding or hard reasoning, but community-made small models can. He enjoys testing the new ones.
- He found he likes running AI more than using it. The machine is best for training: he is working on his own full fine-tune and hopes to share it next month.

## Stance on AI hype, art and backlash

- He dislikes image and video generation. He says AI art "looks ass", is instantly recognizable, and the good-looking pieces are often ripped off from artists, so he would rather look up the artist. He stands with the drawing community from his drawing video. He would accept it only for low-end stock images or backgrounds.
- He finds AI everywhere irritating, for example hotel rooms advertising AI and useless YouTube AI features, calling it a buzzword.
- He calls reflexive anti-AI takes just as shallow as the hype. Self-hosting showed him how much misinformation surrounds AI.
- He used AI itself to find which model to run, and says "I do not f with" AI image generation but has no strong opinion otherwise on the technology.
