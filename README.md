# Let’s Talk

## The First Village

Home offers six independent Quick Practice activities. Today's Mission resumes the next narrative chapter. Journey is a horizontally scrolling world with six playable chapters in The First Village and four locked regional previews.

Stage 1 and Quick Practice support English, Hindi, Bengali, Tamil and Marathi. Village Debate uses local intent rules and previous exchanges to select responses in the practice language.

The adventure adds a versioned section to the existing local profile and history store. Older sessions retain their original XP and history, but do not unlock narrative chapters. Confirmed rounds, purchases and market sales update the same store. Only the first reward for each round slot, chapter and stage adds adventure XP. Game coins have no real monetary value. To review a completed village, return to Journey. For the visual system, see [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).

**Small talks. Big steps.** A multilingual speaking-practice companion that runs in the browser.

## Run locally

Use Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). In Windows PowerShell, use `npm.cmd` if script execution is restricted. A Docker run serves the app at [http://localhost:8080](http://localhost:8080).

```sh
npm run typecheck
npm run build
docker compose up --build
```

## Demonstration

For the village adventure, open **Journey** and select **The Honey Hive**. Replay the first word, spell it one unit at a time, and correct the same boxes if the browser misheard you. Eight matching rounds open **The Honey Market**. The 20-point score still determines the final percentage shown in the jar. Hear the word on the active jar and pack ten jars with matching spoken transcripts to collect 250 game coins.

In **Land of Letters**, read each passage aloud and review the browser transcript. A meaningful reading attempt with up to 50 transcription differences unlocks the 40-coin purchase for that round. When all five empty plots are ready, continue to **Build Your World**. Describe each image in at least 100 spoken words. Local rules check for at least three distinct groups of scene terms in the original transcript. Each accepted response constructs the assigned building on the same island.

In **The Village Debate**, speak first as the parent. Explain the illness, then suggest a way to review the assignment. The teacher’s response takes earlier points into account. Finish the conversation to open **Harvest Rush**. Select the active watermelon, say a word or describe the picture, and collect at least six. Harvest submits the final transcript after a pause. **Done speaking** ends the recording immediately. Choose a shared 90-second timer, 120 seconds, or untimed play. Each mode tracks its own personal best.

Select the small Pip icon in the sidebar to open the Introduction and play Pip’s greeting. From **Home**, try **Sound Sprint**, **Tongue Twister Showdown**, **Voice Control Challenge**, **Sound Detective**, **Sentence Snap**, or **Quick Reply**. Every game has an untimed option and its own saved scores. Quick Practice scores and XP are separate from adventure progress.

A profile can open one personalized entry level. The main trail also opens levels in order as the user completes them. A guided branch counts toward the relevant level where applicable and can be completed once per source session. Each logged practice session awards 20 XP for participation. The first newly completed session each day grants a single 10 XP mission bonus. Earlier progress keeps its original XP. Chapter chests show earned milestones. The app tracks self-reported comfort, hints, and attempts to suggest alternatives and shows the reason for the recommendation.

## Languages, speech and storage

- Activity prompts and all six conversation scenarios have content in English, Hindi, Bengali, Tamil, and Marathi. Most navigation and controls are in English. Voice Spelling Bee uses letter names in English and whole words or script clusters for the other practice languages.
- Browser Speech Recognition uses one locale at a time and may need microphone permission and internet access. The recognizer can time out independently of the speaking session. The app retries bounded recognizer restarts and keeps transcript segments. Browser vendors may process audio remotely.
- All six village chapters have a practice-language selector. Changing it restarts the current prompt and preserves completed rounds. Chapter controls use English. Indian-script spelling uses written units, and some speech services may join spoken units into words. Review and correct the units before submitting.
- The Hive opens editing after a transcript and offers explicit typed accessibility support when the microphone or recognition service is unavailable. Spoken games preserve the original browser transcript and use saved corrections for text-based gameplay checks. A saved correction represents the user’s text, separate from browser-recognised speech. Harvest and Quick Practice checks use local rules, which can miss valid answers. Voice Control shows relative sound activity and asks the user to confirm their own attempt. Sound Detective needs a matching system voice and uses audio playback without the microphone.
- Optional recording uses MediaRecorder and a Web Audio level meter on localhost or HTTPS. Consent and persistent saving both default to off. A clip stays in memory for immediate playback unless the user chooses local saving via IndexedDB. Participation activities accept a finished clip even when transcription fails. Activities that need meaning or editable letters also accept text. The browser recognizer may use its own default device separately from the selected recording input. An ambient check is approximate, with no calibration.
- Prompt playback uses browser system voices. Automatic selection prefers matching Indian locales and can favor enhanced voices when the browser provides an identifiable name. The app has no standardized gender metadata to present. Optional autoplay may be blocked until a user gesture. Written prompts and typed practice are available when audio cannot play.
- LocalStorage holds the profile, preferences, voice settings, session metadata, Quick Practice scores and the debate exchanges used to resume the conversation. Other practice response text stays in memory except for optional saved reflections. Onboarding text is saved as part of the profile. Optional reminders appear in-app while its tab stays open.
- The app requires no login, backend, paid provider, or API key. Practice participation and self-reported comfort drive progress. The app does not perform clinical assessment or evaluate speech or story quality.

## Source layout

React, Vite, TypeScript, and React Router provide the application shell. Tailwind CSS supplies theme tokens, Motion handles selected animations, and Lucide supplies interface icons. Game interactions live in `src/games`, original SVG art in `src/illustrations`, localized content in `src/content`, browser audio in `src/speech`, and persistence and recommendation rules in `src/state`.

## Voice provider decision

Browser synthesis is the default because it adds no download, API key, extra Docker service, or hosting cost. Offline playback depends on installed local voices. Voice quality and timing depend on each device.

AI4Bharat Indic Parler-TTS offers multilingual neural speech and lists an Apache 2.0 license. Its published main weights are 3.75 GB and gated, with Python-based inference instructions. Running it offline would require acquiring the model and adding a separate runtime or packaging work, with startup time and hardware needs to test. [Model card and access](https://huggingface.co/ai4bharat/indic-parler-tts) · [Model files](https://huggingface.co/ai4bharat/indic-parler-tts/tree/main)

Piper is a local alternative. Its documented catalog includes Hindi and its voices have individual model cards and licensing terms. A consistent five-language bundle, model download sizes, native-sounding samples, browser support, and Docker startup would need verification before adoption. [Piper catalog](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/VOICES.md) · [Model licensing](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/LICENSING.md)
