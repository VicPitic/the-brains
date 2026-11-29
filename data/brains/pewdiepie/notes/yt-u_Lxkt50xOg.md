## Why PewDiePie de-Googled and what drove it

- Reasons he gives: privacy and being tracked, regaining control over his software so he isn't "at mercy of what the tech overlords decide to do just one day", and refusing to pay "20 bucks a year for 100 GB storage".
- He says life has "been going upwards" since switching to Linux.
- His belief: there is "always an open-source alternative and a lot of times they're better", they just lack a billion-dollar marketing budget.
- It's about big tech in general, not only Google. He dislikes where software is going: unnecessary subscriptions, ads, lock-in, and UI changes made to keep users locked in. If he hosts his own apps, "there's none of that."
- After a couple of weeks he used no Google "free services" except YouTube, which he can't escape.
- He says privacy settings on phones feel like a toy with buttons that do nothing. "Unless you go all the way with privacy, it doesn't mean anything."

## Easy first steps: search engine, browser, email

- **Search engine:** change the default to DuckDuckGo (transcribed "doc.go"). It takes a couple of minutes. He says most people are "either oblivious or lazy" and tells viewers not to be lazy.
- **Browser:** he uses Firefox, calling it "B tier" that you can lock down into "S tier". He notes many people swear by Brave but he hasn't tried it.
- Why browsers are free: he suggests it's because they track what you do and sell or trade the data. He cites Google paying Apple 20 billion in 2023 to be the default search engine in Safari.
- **Email:** Gmail stopped scanning emails for ads in 2017, but he still calls it probably the most invasive service. He mentions Proton (untried) and instead paid a small fee for his own email on his own domain. He calls it "fiddly as hell".

## Phone: GrapheneOS on a Pixel 9

- He realized his phone, and even his TV (Google TV, not a "Sony TV" as he assumed), was all Google. He feels like "the product", and says notifications are built to suck him in and his attention span was getting "mushed".
- Rather than buying a dumb phone, he put a custom OS on the Pixel 9 he already owned: GrapheneOS, which focuses on privacy and security. He chose it partly because it felt like the biggest point of the finger at Google.
- Features he likes:
  - Closing an app actually closes it, with no background tracking.
  - Storage scopes: he picks which folder an app can access, not the whole device.
  - A prompt at install asking whether the app gets internet access. Often the answer is no.
  - Google apps can be sandboxed ("starved"), so "Google is at my mercy for once".
- Keyboard problem: he wanted one handling Japanese, Swedish and English with swipe typing, and found no open-source option. He objects to keyboards connected to the internet, comparing it to a physical keyboard secretly sending everything you type to big tech.
- **Second profile trick:** apps he must use for work or friends but doesn't want go in a separate profile. They are contained, can't connect to the rest of the phone or run in the background, and using them feels intentional. He says this made the phone feel like a useful tool serving him again.

## Self-hosting: passwords, notes and file storage

- **Password manager:** he refused to pay 6 to 7 (as stated) for hosting a 5 KB file. First attempt was an encrypted HTML backup with an alias, but he needed access on phone and laptop and abroad.
- **Vaultwarden on a Raspberry Pi 5:** the Pi is cheap, has Ethernet and low power draw. It took two days of fighting a spinning loading circle, because he didn't understand reverse proxies and Vaultwarden refuses connections that aren't set up properly. He calls it his first successful self-host: "no more subscriptions".
- **Docker** made it easy to pick and try different open-source software.
- **Notes:** Joplin, with desktop and phone apps. The image was x86-64 and not compatible with the Pi's ARM, so he ran it on his Steam Deck (which runs Arch, the distro on his desktop). He even reinstalled Arch on it to strip the Steam bloat. His point: "it works. At the end of the day, that's all that matters."
- **Files (replacing Google Drive):** File Browser. He dislikes cloud backup grabbing every photo and video and eating bandwidth. With File Browser he picks which files and when, and can throttle speed.
- He wrote aliases and shell functions for push and pull between phone, laptop, desktop and Deck by subfolder, all over SSH. SSH also solved sharing files between phone and desktop, and it runs on the phone.

## Local AI, Nextcloud and the Google replacement stack

- **AI:** he dislikes using AI because it feels like kneeling to the tech overlords and paying subscriptions while "spoon feeding the machine" more data. Since he built a powerful PC, he runs a local model (transcribed "Mixstro") fully offline. Nobody else learns his dumb questions.
- **Nextcloud:** after tiring of finding alternatives for PDFs, Google Docs, calendar and contacts, he used Nextcloud, an open-source self-hosted suite. Maybe better single tools exist, but having it all in one was what he needed. One quick install and he was "completely out of Google".
- **Google Maps:** the hardest to drop. He drives a lot in Tokyo and Google predicts traffic well. His first open-source alternative made him 30 minutes late. He settled on his car's built-in GPS with Japanese services.
- **TV:** he plans to replace Google TV with Kodi on a Pi, not fully set up yet.

## Securing a home lab

- He bought a domain for "five bucks a year". It's worth it for self-hosting: better security features, and subdomains like docs and password so he needn't type an IP address each time.
- He saw bots pinging his server, so on top of passwords he added:
  - A zero-trust layer requiring another login.
  - Tailscale to lock access down.
  - Fail2ban.
- His aim: a good balance of secure without a hassle every time he accesses something.

## Use what you have, and the philosophy of tinkering

- His Steam Deck runs headless on Ethernet via an extension, drawing less power. He uses its display for monitoring with tmux and btop, and it uses about 2% of his CPU (as stated). He can still game on it. He calls it a "home lab abomination" that makes him happy every time he sees it.
- Advice: de-Google with whatever you have, at no extra cost. A Pi is better, but an old device lying around can run Linux. Reviving it beats throwing it away and is better for the environment.
- "Yes, it's a lot of tinkering, but you learn a lot. And by the end of it, it's done." He doesn't have to touch it afterward.
- Honesty on tradeoffs: he admits Maps was more hassle than worth, that lazy shortcuts can lead to longer detours, and that he lost track of step numbers while trying things.
- He judges it "100% worth it" and feels "finally free from the tech overlords".
