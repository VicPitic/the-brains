## Why PewDiePie builds his own devices: refusing subscriptions and data collection

- The trigger was a dog-monitoring camera for his Mitsubishi Delica minivan. His old Tesla had "dog mode" (just a temperature control sensor), and the new van had nothing like it.
- He bought a camera with a humidity and temperature sensor. While setting it up he got angry: it charged a monthly fee to use its features, and the humidity sensor wanted his private information.
- That is when he decided to build his own camera instead.
- The same motive drove his second project. He wanted to replace his Alexa because it nags for updates, logs him out on every reboot, and he doesn't like "Jeff Bezos staring at me while I'm sleeping."
- He picks open-source and local tools to avoid Amazon or Google APIs: "The whole point was kind of to avoid that."
- His summary of the camera: "It's not the best camera, but it's my camera." Quality is worse than a store-bought one, but he can do whatever he wants with it, unlike one you pay to use.

## Project 1: Raspberry Pi dog spy camera, and the troubleshooting lessons

**Build**
- Hardware: Raspberry Pi (a single-board computer that runs Linux), the official Raspberry Pi camera, a DHT temperature and humidity sensor, a battery, and a 3D-printed case.
- Setup: flash an SD card, then connect remotely over SSH. He loves controlling a computer purely from the keyboard: "I'm typing spells with commands."
- The Raspberry Pi flashing software failed, probably for lack of root access. He flashed the drive manually on Linux with `lsblk` and mount. He warns that manual flashing is "a bit like a nuclear launch without the glass cover," since one wrong move can wipe a disk.
- Libcamera worked for photos, video and streaming, but he couldn't code well enough to use it directly.
- He switched to RaspiCam, which worked until one reboot killed it. Forums revealed RaspiCam had been deprecated since 2021, while tutorials still recommended it.
- After a lot of trial and error he got a live stream working: "Sheer stubbornness made this happen."

**Result**
- He tested it on a road trip with Marissa and could check on the dogs while they stopped to eat.
- Wanted next: phone notifications when temperature or humidity goes too high or low. He admits he doesn't know how to do this yet.

**Lessons**
- Read the forums to find out whether the tool in the tutorials is still supported.
- A working but imperfect result still counts as a win.

## Project 2: offline Linux nightstand clock to replace Alexa

- The speaker worked on the first try, and Spotify was easy to set up by installing a package. He expected the project to be easy because he had been through the camera issues, but the hard parts came later.
- Most of the time went into 3D printing. He wanted a handheld feel inspired by old handheld radios.
- His printer's filament sensor kept falsely reporting a jam. He looked into hacking SSH access to remove the sensor function, then decided to buy and replace the sensor instead: "Maybe I don't have to fight every battle."
- He found a cheap screen and a script with blinking eyes, which gave the device a "Bemo vibe."
- Loose cables kept falling off even after resoldering. Hot glue fixed it: "Instant stability."
- The I2C microphone was hard, because GPIO hardware is not plug-and-play: you must activate it and find the right package. He used a USB microphone instead, which was nearly plug-and-play: "I don't have to fight every battle."
- Vosk is open-source speech recognition that transcribes locally and fully offline. He used it for voice commands.
- He also found an open-source plug integration, so "lights on" and "lights off" work by voice.
- Marissa's push to add the microphone led him to Vosk. He also notes that tiny speakers are bad by default: "Physics is physics."
- Safety joke: he said cutting the speaker's ground wire makes it sound amazing, then added "Do not cut the ground wire."

## Project 3: the "Tamagotchi that takes care of you"

**Origin**
- Tokyo weather is unpredictable, and Marissa often asks what to wear. Raw data like "20 degrees but feels like 28, maybe rain" isn't helpful.
- His idea: show an avatar dressed for the weather and just match its outfit.
- A small e-ink display he ordered turned out far smaller than expected. Marissa found it cute, which made him rethink "tiny," and he thought of Tamagotchi.
- He disliked how Tamagotchis felt like a chore, so he flipped it: "What if instead of you taking care of Tamagotchi, Tamagotchi take care of you?" He calls it his "billion dollar idea."

**Features**
- Weather outfit: the avatar shows what to wear. It showed 29 degrees now and 22 degrees and cloudy in 5 hours, with t-shirt and shorts, and a hoodie when cold.
- Water tracker: press to register a glass (250 ml), capped at eight. Marissa suggested it, and he confirmed free phone water-tracking apps are terrible.
- Meditation: pick a duration (he used 10 minutes) and get breathe in, hold, breathe out prompts. He liked this on an old smartwatch.
- Ideas not built: quests, leveling up, habit building, and prompts like "call your mom, go to a park, compliment a stranger."

**Build decisions**
- He dropped the e-ink screen because its refresh rate was poor and it lacked partial refresh.
- Marissa drew the Tamagotchi art.
- He added buttons, which he calls the biggest weakness: "they look terrible" but they work.
- The battery attaches with a magnet because it wouldn't fit. Boot time is slow.
- He set a deadline and crunched to finish. It is far from finished or practical.

## Why he does this: learning and making after daily YouTube

- He spent about 2 months on and off on these projects.
- He realized "I love learning stuff." After years caught up in daily YouTube videos, he feels he never learned or built anything for himself.
- He always wanted to invent things but lacked "the time and the skill or honestly just the patience."
- He felt he'd be "cheating myself" if he skipped the last project.
- He describes himself as a noob who doesn't know how to code, and he builds anyway, driven by challenge and stubbornness.
- He would like to build things with his son Bern when he's older, if Bern has an interest.
- He plans to share more of these projects if viewers want.

## Practical tactics from the builds

- Prefer a USB peripheral over fighting GPIO or I2C drivers.
- Check whether a tool is deprecated before spending hours on it (RaspiCam, deprecated since 2021).
- Replace a faulty part (a cheap filament sensor) rather than hacking around it.
- Use hot glue for cable strain when soldering keeps failing.
- Keep the scope simple and set a deadline to finish.
- Use open-source local software (Vosk, open-source smart plug control) to avoid cloud accounts and subscriptions.
- Be careful with manual disk flashing on Linux: one wrong move can destroy a disk.
