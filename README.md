# Nau Thar

**"Only five more!" "Eight! Not one less!" "Six!" "Deal!"**

You're tired in the middle of your squats, and a human pyramid is standing there because of your reps. So you beg for fewer. They haggle back, out loud, in your language. You settle on six, and the camera counts all six. Stop, and everyone comes down.

**[Play it](https://nau-thar.onrender.com/)** · **[Watch the 3-minute demo](https://youtu.be/iWOQ_7s5yrQ)** · No login

**Judging? Start here:** open the link and tap "Judges: watch a round". It takes about 90 seconds and needs no camera. After a quiet spell the server needs about 15 seconds to wake up.

- **The problem:** exercising alone at home is boring and easy to skip. Nobody notices when you stop. Here a whole street does.
- **The hard part:** what you say changes what the camera asks of you. An offer in any of 11 languages becomes a deal, the deal becomes the new target, and the camera holds you to it.
- **Sarvam:** Saaras hears you, Prism judges your excuse, Sarvam 105B answers, Mayura translates and Bulbul speaks. Token Factory comments on your progress, and Voice Agents lets you call Bhima when you can't get started.

## How we checked it

Run `npm test`. It needs no key and nothing to install. All 125 tests pass, with a stand-in in place of Sarvam.

| Question | What we checked |
| --- | --- |
| Does it count properly? | Five recorded squats count as five. Shallow squats, leaning too far and knees falling in are each caught. Standing still counts nothing. |
| Does it work on real people? | The game's own tracker followed the people on film in the judges' round, and its judges counted every rep. |
| Does it understand a bargain? | Offers are tested in all 11 languages, and an excuse with a number in it is still an excuse. |
| Can the AI make up your numbers? | A progress line with a number that isn't yours is thrown away. |
| What if you're hurt? | Pain is recognised in every language and always pauses the game, before any joke or deal. |
| What if Sarvam fails? | A written line takes over, and the caption still arrives. |
| Does the call with Bhima work? | Yes. I called him on the live site myself. In the call in the demo video, he bargains down to 5 squats and the game picks up the deal. |

![The first page: a painted street with a human pyramid under a hanging pot, and the exercises to choose from](docs/first-page.jpg)

Your exercise builds a human pyramid. The webcam counts your reps, and as you do them people climb onto each other's shoulders, row by row, as they do at dahi handi in Mumbai. Slow down, and the whole tower starts to wobble and shout at you. Stop, and they all come down. Get five rows up, lift both hands, and you break the pot at the top.

You don't argue with a coach here. You argue with the people standing on each other's shoulders, out loud, in your own language. A good excuse buys ten seconds of rest. A bad one makes them wobble. Or bargain: "Only five more!" "Eight! Not one less!" "Six!" "Deal!" Then the camera counts what you agreed.

**Your camera video never leaves your device.** The game follows your body in your own browser, and the camera picture is never saved or sent.

**New to exercise?** Start on Easy, take your time, and stop if anything hurts. You can also tick "I'm sitting down" and play from a chair. The first page says this too, in all 11 languages. Nau Thar is a game, not medical advice.

| Bargain for fewer push-ups | Your victory picture | Kuch Nahi, the second game |
| --- | --- | --- |
| ![Selvi, high up in the pyramid, says: Seven! Not one less!](docs/bargaining.jpg) | ![A painted card with a full pyramid, a broken pot, a name, 12 squats and 8 lunges, and Day 5](docs/victory-picture.jpg) | ![A pixel train at night in Ahmedabad, with passengers in the windows](docs/kuch-nahi.jpg) |

The first picture is from the sample round, and the name on the card is made up.

There are two games here:

- **Nau Thar** is the main game. You exercise in front of a webcam and talk back to the people in the pyramid. It opens first.
- **Kuch Nahi** is a small listening game on a train. You hear how Papa says "nothing" and find the passenger who sounds the same. To open it, tap the "Play Kuch Nahi" sign on the first page.

Both speak Hindi, Bengali, Marathi, Gujarati, Punjabi, Tamil, Telugu, Kannada, Malayalam and Odia. Nau Thar also speaks English.

## Watch before you play

Tap "Judges: watch a round" on the first page. People on film exercise, the pyramid climbs, someone makes an excuse, they bargain, a friend steps in, and the pot breaks. It takes about a minute and a half, needs no camera and makes sense with the sound off. It is a sample, so it never counts towards a streak. Stop it at any time.

The film is edited from free [Pexels](https://www.pexels.com/license/) clips: [1](https://www.pexels.com/video/8171292/), [2](https://www.pexels.com/video/5034562/), [3](https://www.pexels.com/video/5034577/), [4](https://www.pexels.com/video/5034568/), [5](https://www.pexels.com/video/5034330/), [6](https://www.pexels.com/video/5034572/). The people in it are not players and do not endorse the game. The game's own tracker followed them and its judges counted every rep, before the round was put together. The pauses while the pyramid talks were made by slowing down and repeating a moment of film, and the arm raises are slowed a little too. Pictures in between were calculated to keep that smooth.

In the demo video, the people exercising are in free stock clips from Pexels ([squats](https://www.pexels.com/video/5034562/), [more squats](https://www.pexels.com/video/5034577/), [a friend's squats](https://www.pexels.com/video/5034571/), [stretching](https://www.pexels.com/video/5034572/), [push-ups](https://www.pexels.com/video/5034568/), [arm raises](https://www.pexels.com/video/5034330/), [lunges](https://www.pexels.com/video/8171292/), [form check](https://www.pexels.com/video/6525502/)), and the game counted them itself.

## How Sarvam is used

| Step | Sarvam service | What it does |
| --- | --- | --- |
| Hear | Speech to text, `saaras:v4` | Turns the spoken excuse into text, mixed languages included |
| Judge | Prism, `sarvam-prism` | Decides if the excuse is good, weak, repeated, not an excuse, or about pain |
| Reply | Chat, `sarvam-105b-conversations` | Writes one short line in the language you chose |
| Praise | Token Factory, `gemma4` | Writes Bhima's line about your numbers on "Your progress" |
| Call | Voice Agents | A live phone call with Bhima, who talks you into one small exercise |
| Translate | Text translation, `mayura:v1` | Puts the game's longer tips and messages in your language, in everyday speech |
| Speak | Text to speech, `bulbul:v3` | Says it in that character's voice, and speaks all the moods in Kuch Nahi |

## Call Bhima

Can't get yourself to start? Tap "Call Bhima" on the first page. He picks up in your language, listens to your excuse and bargains until you agree on one small exercise. Hang up, press Start, and that is the round: the camera counts exactly what you agreed. If you say that something hurts, there is no deal, only advice to rest.

The call runs on Sarvam Voice Agents and lasts up to two minutes. The sign is there only when the server has a Voice Agents key. To set it up, make an agent whose greeting is only the input variable `greeting`, allow all 11 languages, and put its key and address in `VOICE_AGENTS_KEY` and `VOICE_AGENT` (see `.env.example`). It needs Node 22.

## How to play Nau Thar

1. Pick your language, up to four exercises, and Easy, Medium or Hard. Press Start and allow the camera.
2. Stand back until your head, shoulders and arms are in the picture.
3. Watch the move once, then do it. Every rep the camera counts helps someone climb.
4. Tired? Say your excuse out loud, or press "Give an excuse". A good one buys ten seconds of rest. Or say "only 5 more!" and bargain, or "Friend, save me!" and swap places. Ask "How many left?" and Bhima tells you.
5. When everyone is up, lift both hands to break the pot. Petals rain down and the whole street cheers for you.

When the pot breaks, "Your picture" makes a painted picture with your name, what you did today and your days in a row. It is made on your device, and it goes nowhere until you share or save it. Then Bhima suggests a cool-down: sit down and play Kuch Nahi.

The game shows these steps before your first round. To read them again, tap "How to play" on the first page.

## How to play Kuch Nahi

1. Listen to how Papa says "nothing". He may be angry, sad, loving, worried or laughing.
2. Listen to the passengers as the train passes, and tap the one who sounds like him.
3. Three wrong throws and the game ends. Get through five cities to finish.
4. Watch for surprises. When the monkey comes, tap it before it steals your points.

The game shows the steps before your first game, and "How to play" on its first screen opens them again.

## Run it

You need Node 20 or newer. There is nothing to install.

```
cp .env.example .env
npm start
```

Open http://localhost:5173 in Chrome. Your shoulders and arms are enough to start. If your legs are in the picture too, the coach can also check your form.

Put your Sarvam key after `SARVAM_API_KEY=` in `.env`, then restart. Never commit that file. Without a key the game still works, but excuses are picked or typed, the replies are written ones, and your browser's own voices read them. If it has no voice for a language, a Hindi one reads those lines.

Browsers only allow the camera and microphone on `localhost` or an `https` address, so opening it on a phone needs an `https` link.

If a voice from Sarvam fails, the terminal says which one and why, such as `Voice failed: Manju, kn-IN, speaker gokul. Sarvam /text-to-speech answered 429`, and your browser reads the line instead. The message never holds your key or what a player said.

## Exercises

Squats, lunges, push-ups, burpees, planks, arm raises and jumping jacks. None of them needs equipment. In a jumping jack you can step out instead of jumping. The pot in the last window is today's challenge: two exercises that change every day, the same for everyone. On the first page, write your name if you like, tap up to four pictures, and choose Easy, Medium or Hard. Or tap "or type it" and write what you want, such as "20 push ups and lunges". Tick "I'm sitting down" for a round of arm raises on a chair. Tap anything you picked again to let it go. You finish one exercise before the next one starts, and the round after that brings exercises you haven't done yet. Before each exercise you see it done right, and a small figure keeps doing it beside your camera. The camera counts each rep, and when your form slips, the coach shows your mistake beside the right way to do it. If your legs are out of view it still counts, but it can't check them. For the floor moves, turning side on to the camera works best.

Your streak grows only on days when the camera has seen you exercise.

Tired? Give an excuse. Bhima, Manju and Selvi take turns to answer once they are standing. The meaning is always shown in English. A good excuse buys a rest.

**They remember you.** When you come back, one or two of them greet you while you stand back from the camera. Bhima asks about your last excuse, Manju brings up your last deal, and Selvi asks for one more than last time. After a few days away: "We have been standing here for four days!" When a round ends you can promise to come tomorrow, and they check. Each joke is told once. If something hurt last time, nobody jokes, and Bhima asks if it still does.

**Two friends, one pyramid.** Too tired to go on? Say "Friend, save me!" or tap it under "Give an excuse". Everyone holds still while you step out of the picture and your friend steps in. The friend lifts both hands and carries on from the same number. Call again to swap back. The end page and the victory picture show how many each of you did, and only your own go into your diary. The camera follows one person at a time.

**One good one.** Make the same mistake twice and Bhima stops everyone. The drum goes quiet, the pyramid freezes, and they watch while you do one good one, which counts. If the second try is not there yet either, they let you carry on, so nobody gets stuck. It happens once at most in each exercise.

**Bhima squats with you.** He stands at the bottom and bends as you bend. If your legs are in the picture and you stop halfway down, he calls "A bit more… a bit more!", and "Yes! That's it!" when you get there.

**How many left?** Ask it out loud in the middle of an exercise, in any of the eleven languages, and Bhima answers with the number the camera still has to count. It costs you nothing: nobody wobbles for asking. Saaras hears the question, the game itself reads the count, and Bulbul speaks the answer. You can also type it, or tap it under "Give an excuse".

**Bargain.** Say, type or tap an offer such as "only 5 more!" in any of the eleven languages. They ask for more. Answer with yes, no or another number, or say nothing, which means yes. They never go below half of what is left. The rest of that exercise becomes the number you agreed, and "Deal: 6" stays on the page while the camera counts it. Slow down and they remind you that you gave your word. One deal for each exercise. If you say that something hurts, the game pauses, whatever else you said. The bargaining itself is worked out on your device, so it also works without a key. With one, Saaras hears the offer and Bulbul speaks the haggling.

Pause stops the round and keeps your place. Lift both hands to carry on, or choose Stop for today.

Choose your language on the first page: Hindi, Bengali, Marathi, Gujarati, Punjabi, Tamil, Telugu, Kannada, Malayalam, Odia or English. Everyone in the pyramid speaks it: the coach's tips, the numbers, the cheers and shouts, and every answer to an excuse. Each of them has their own voice.

The words on the screen follow your language too, in both games. The buttons and the how-to-play steps are written into the game, so they work without a key. With a key, Sarvam also translates the longer tips and messages, once for each language, and the server keeps them on disk. Without one those stay in English. To read English while the voices speak your language, open the language list and choose "Show them in English". Some texts that are put together while you play, such as the scores in Kuch Nahi, are in English only.

## Voices in Kuch Nahi

Each game stops in five of ten cities, and each city speaks its own language: Hindi, Bengali, Marathi, Gujarati, Punjabi, Tamil, Telugu, Kannada, Malayalam and Odia. With a Sarvam key, Bulbul says the same words angrily, sadly, lovingly, worriedly or while laughing.

Bulbul has no setting for a mood. The game asks for a different speed, expressiveness and punctuation for each one, adds "ha ha ha" for laughing, and changes the pitch and tremble in the browser. "Bulbul report" in the game shows which moods players really hear in each language. Without a key, or if Sarvam doesn't answer at a stop, made-up sounds take over.

## Why there is no login

You open the link and play. There is no sign-up, no password and no email to give, because the game doesn't need to know who you are. It also means there is no list of players on a server that could leak.

What the game remembers is kept by the browser you play in, in its local storage:

- your name, language, exercises and level, and the day you last did the challenge
- the days you played and your streak, and how many of each exercise you did in the last 60 days
- your last 30 excuses, how your last deal ended, whether something hurt, and your promise for tomorrow
- your best score in Kuch Nahi

This stays in that one browser on that one device. Another phone, another browser or a private window starts fresh, unless you bring your streak along with "Save my streak" (below).

**If you delete your browsing data, it is gone.** In most browsers, clearing only the history (the list of pages you visited) keeps it, and clearing cookies and site data deletes it. In Safari, clearing the history normally clears the site data too. The streak then starts again from day 1. We can't bring it back, because we have no copy. Only you can, with a link you saved. Safari also deletes this by itself [after seven days in which you don't use the site](https://webkit.org/tracking-prevention/). The game still works as before: you type your name and start again.

### Your progress

"Your progress", on the first page and after each round, shows your last seven days as pots, your days in a row, your best day, and how many of each exercise you have done. Then Bhima tells you how you are doing, out loud and in your language. Gemma 4, on Sarvam's Token Factory, writes that one sentence from your real numbers, and Bulbul speaks it. The server throws the sentence away if it holds a number that isn't yours, and asks Sarvam 105B instead. Without a key, a ready-made line takes its place. The game keeps exercise counts for your last 60 days of play.

### Save my streak

"Save my streak", in "Your progress" and after each round, gives you a link to keep, for example in a WhatsApp chat with yourself. Open it on a new phone, in another browser or after deleting your browsing data. The game shows how many days in a row it found and adds them only when you tap "Bring it back".

- The link itself holds the days you played and your language. It has no name, no excuses and no exercise counts.
- The days come after the `#` of the link. Browsers never send that part to a server, so ours doesn't see them.
- It holds the days up to the moment you saved it. After you play again, save a new one.
- Anyone who has the link can see those days and add them to their own game. There are no prizes for a streak, so we chose a simple link over an account.
- A link that was cut off on the way is refused, so you never get a wrong streak back.

That is the price of not collecting anything, and for a game like this we think it is the right one. To remember a day, save your victory picture. It shows your name, what you did and your days in a row.

If you share a device, the next player sees your name and streak. Clear this site's data in the browser to remove them.

## What leaves the device

| What | Where it goes |
| --- | --- |
| Camera picture and body points | Nowhere. They are used on the device and never saved. |
| Your name | Nowhere. It is remembered in your browser and shown only on your screen, and in your victory picture if you share it. |
| What they remember: the kind of your last excuse, how your last deal ended, whether something hurt, your promise | Nowhere. It stays in your browser. If a Sarvam voice speaks a greeting, the server is asked for that ready-made line, never your name. |
| Your victory picture | Nowhere, until you press Share and pick who gets it. |
| The exercises and level you choose | Nowhere. Your last choice is remembered in your browser. |
| Streak and exercise counts | They are kept in your browser. When you open "Your progress", six numbers (days in a row, days in all, days this week, reps in all, most reps in one day, reps today) go to Sarvam through the game's server, so Bhima can say something about them. No name goes with them, and the server keeps nothing. |
| Your "Save my streak" link | Nowhere, until you send it to someone. It holds your days and language, and the game's server never receives them. |
| A spoken excuse | The recording goes through this server to Sarvam. In a camera round the microphone listens for excuses, so other talk nearby can be sent too. |
| A typed or picked excuse | The text goes through this server to Sarvam. |
| Excuses from today, and the last one from an earlier day | Sent along with a new excuse, so the character can tease you. The last 30 are kept in your browser. |
| The game's own tips and messages | Sent through this server to Sarvam to be translated. They hold nothing about you. |
| Kuch Nahi: score, answers and voices you add | Nowhere. |
| A phone call with Bhima, only if you tap "Call now" | Your microphone during the call goes through this server to Sarvam Voice Agents, which records the call. The game says so before it rings. Sarvam also writes down what is said, so the game can show it and read which exercise you agreed on. Your name is not sent. |

Without a Sarvam key nothing is sent at all. This server doesn't save or log what players say. Clearing the site's data in the browser erases everything the game remembers.

## Safety

- The browser never sees the Sarvam key, and log messages never contain it or a player's words.
- `DAILY_TALKS` and `PLAYER_TALKS` limit voice replies per day, for everyone and for one player. `DAILY_LINES` and `PLAYER_LINES` limit new voice lines for both games, and `DAILY_WORDS` the translations. A line is made once, then kept on disk. One player can also make at most 10 a minute. `DAILY_CALLS` and `PLAYER_CALLS` limit phone calls with Bhima, 15 a day for everyone and 3 for one player unless you change them, and no call lasts much longer than two minutes. Other websites can't use your server's Sarvam replies through a visitor's browser.
- The game's page is only allowed to contact this server, so nothing on it can send the camera elsewhere.
- Only your own computer can open the game unless you set `HOST=0.0.0.0`. Do that when you host it for others, over `https`. If your host puts a proxy in front, set `TRUST_PROXY=1`, or `TRUST_PROXY=cloudflare` on Render. `render.yaml` already does this, and Render asks for the key itself, so the key is never in the code.
- Anyone who opens a web game can read the part that runs in their browser. The key, the server and its instructions to Sarvam are not in that part.

On camera, the page shows the exercise in big letters, the number left, and your own picture, because you stand two or three metres away. The number left is also called out loud. When a round ends, lift both hands for the next one.

If someone says that something hurts, the game always pauses.

## Where things are

- `server/`: the small server and all Sarvam calls. `call.mjs` is the phone call and `socket.mjs` its connection to the page
- `public/phone.js`: the page's end of the phone call
- `public/judge.js`, `judge-floor.js`: count moves and spot mistakes
- `public/plan.js`: turns what you tap or type into a round
- `public/main.js`: the game itself
- `public/bargain.js`: understands an offer in every language, and haggles
- `public/street.js`: opens the page with a still of the street (`street.webp`), then swaps in the living painting
- `public/form.js`: when Bhima calls during a squat, and what he says while everyone watches you
- `public/progress.js`: adds up your numbers, and checks that Bhima only says real ones
- `public/left.js`: understands "How many left?", and Bhima's answers
- `public/friend.js`: understands a call for a friend, and what the pyramid says
- `public/picture.js`: the victory picture
- `public/remember.js`: what they say when you come back
- `public/watch.js`: the script of the sample round
- `public/reel.js`, `round.mp4`: the film in it, with the counts the game made. It loads only when someone asks to watch
- `public/lines.js`: characters and their written lines
- `public/tongues.js`: Bhima's lines, the numbers and the answers in each language
- `public/shouts.js`: what the other four shout, in each language
- `public/written.js`, `words.js`: the buttons and steps in ten languages, and how they get on the screen
- `public/scene.js`, `body.js`, `stage.js`: the painting, the people, and how they move
- `public/kuch-nahi/`: the train game, with its lines and moods in `lines.js` and its surprises in `surprises.js`
- `test/`: run with `npm test`

Body tracking is Google's MediaPipe Pose, drawing is Three.js, and the fonts are Yatra One, Laila, Mukta, Noto Sans, VT323 and Press Start 2P. All of them are included in `public/`.
