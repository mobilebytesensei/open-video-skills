# The stages

Each stage hands its approved result to the next one.

## 1. Story

- **Takes:** the idea, language, audience, length and mood.
- **Makes:** an approved script in the video's language, with a name for every speaker. True stories also need a fact list with sources.
- **Choosing:** a story that the user tells in their own words goes to Your Story First. Real events or explainers need research first. Quick social stories suit Story Reel Writer. Mystery, emotion, horror, twists, series and longer films suit Storycraft.
- **Hooks:** for every script, whichever skill writes it, take the opening, what the people hide and the question of each scene from Hook Engine. In a series, it also says what this film answers and leaves open.
- **Length:** plan about 2.5 spoken words per second for English, then adjust for the language. Shorten for pauses and scenes without speech.
- **Check:** something changes by the end, the opening passes the check in `library/hook-engine/references/first-three-seconds.md`, every scene ends on a question, the end answers the opening, and the script fits the length.

## 2. Voice

- **Takes:** the approved script.
- **Makes:** `voice.wav` and `captions.json`, with a voice and emotion chosen for each speaker.
- **Choosing:** start with Voice Studio. It suggests voices by story, emotion, audience and language, and accepts a voice sample or a recording. For many characters on a timeline, use Mirli if it is connected.
- **Order:** the voice comes before the shots because its real timing decides how long each shot is. If the clips will speak by themselves, approve the lines and the voice style here, then make the speech in stage 4.
- **Check:** the user has listened to a short sample before the full voice is made. Names and numbers are said correctly.

## 3. Direction

- **Takes:** the script, and the real length of each line.
- **Makes:** a shot list, fixed descriptions of characters and places, and one look for the whole video.
- **Shot list columns:** number, seconds, line covered, what we see, who is in it, shot size and angle, one camera move, light, sound.
- **Choosing:** drama, action, horror and anything with acting suit Cinematic Director. Up to about ten simple shots suit Story and Shots. Add Camera and Look to improve plain shots, and Same Character Every Shot when anyone appears twice.
- **Joining shots:** for each shot, also write how it becomes the next one, and name one object that travels through the whole film. See `library/animation-studio/references/motion-rules.md`.
- **Check:** every shot has a reason, one main action and one camera move. The seconds add up to the voice length.

## 4. Pictures and clips

- **Takes:** the approved shot list, characters and look.
- **Makes:** one prompt for each shot, then the pictures or clips.
- **Choosing:**

| The user has | Suggest |
| --- | --- |
| A connected image or video tool | That tool, with its cost |
| An account with a video tool | Prompts fitted by Tool Chooser. The user makes the clips and brings them back |
| A strong graphics card | WanGP |
| None of these, or a wish for animation | Animation Studio, which designs and draws it in code for free. See 2D and 3D animation below |

- **Steps:** write the prompts, check the plan, state the cost, make one or two tests, check them, then make the rest.
- **Check:** use Quality Check on each clip. Remake only the ones that fail.

### 2D and 3D animation

Animation needs no image or video AI, but it needs design. Never settle for the subject alone on a plain background: a video about a key and a lock needs a place, a time of day, light, living details and characters who want something.

| The idea needs | Suggest |
| --- | --- |
| A finished film fast, on a ready template: a greeting, advert, lesson or kids story | Scene Library |
| A designed world with characters or living objects | Animation Studio |
| People who walk, talk and touch, seen from the side | CharAI People, with the world from Animation Studio |
| Something explained: how it works, a map, a chart, a product | Explainer Studio |
| Clay, paper, woodblock, glass or another handmade look | Ten Looks in Code |
| A true story, science fact or launch on a board of photos, maps and papers, up to about two minutes | Documentary Studio |
| 3D: talking puppets, claymation, a product turning, a name reveal | 3D Studio. Say how long it takes to draw first |
| A true story of 3 to 12 minutes, in wide format | Animated Documentary |
| A gentle story for children with a narrator | Story Animator |
| One character in many episodes | Character Rig Guide first, then Animation Studio |
| An animation that already exists but feels stiff | Motion Feel |

- **Choose this in stage 3**, because it changes the shot list: write what the world does in each shot, as well as the hero.
- **Order:** offer two or three worlds, approve one still picture of the world and characters, then the beats, then the full animation.
- **Check:** use the review list in Animation Studio, with at least three rounds.

## 5. Final cut

- **Takes:** the clips or pictures, `voice.wav`, `captions.json`, and any music and sounds.
- **Makes:** the finished video for the place it will be posted.
- **Choosing:** Final Cut builds the whole video. Join and Export suits clips that are already final. Edit Real Footage suits filmed material.
- **Music and sounds:** suggest them from the mood of each part. Use only music that the user may publish.
- **Check:** look at the contact sheet, listen to the start, middle and end, and check that the captions are correct and clear of faces.

## 6. After the film

- **Takes:** the finished video, its script or `film.json`, the platforms, and later the results.
- **Makes:** titles, captions, a thumbnail and a cover, a list of what to change before posting, the plan of a series, or the film in another language.

| The user | Skill |
| --- | --- |
| Is ready to post | Publish Kit, then Thumbnail and Cover, then Before You Post |
| Asks whether they may post it, about the AI label or about films for children | Before You Post |
| Has one good video and asks what comes next | Series Planner, with the open questions in Hook Engine |
| Shares numbers, or is unhappy with the views | What to Change Next |
| Wants a second audience | Another Language |

- **Order:** the words before the picture, because the words on the cover must not repeat the title. The rules check comes last.
- **Posting:** the user posts, or says yes to the exact text and place first.
- **Check:** the title and the cover promise only what the film shows.
