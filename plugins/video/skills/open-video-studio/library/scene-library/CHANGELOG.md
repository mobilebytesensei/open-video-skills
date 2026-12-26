# Changes to the Scene Library

Versions follow three rules. A number at the end (2.0.1) fixes something. A number in the middle (2.1.0) adds parts or fields, and old recipes still look the same. The first number (3.0.0) means that a recipe may look or act differently, and this page says how. Parts are never removed: an old name stays as an alias in `engine/version.js`.

## 2.39.0

Old recipes draw exactly the same pictures, and every older name still works.

- **One film can be drawn on several computers at once.** `render.mjs --prepare film/` makes the voices and the sound once, `film/ --part 3/8` draws an even share, and `film/ --join film/frames` puts the film together. The picture is the same as from one computer.
- Fixed: in the 3D styles, somebody who speaks angrily in a close shot no longer jerks from picture to picture. The camera shakes less, and nobody stamps when the feet are not in the picture. This starts with films made with 2.39.0. A film that was saved before keeps its pictures.
- **A film in another language keeps its shots** (#188). `inLanguage(film, "hi", { ask })` sends only the words, about 3,000 letters for a short film, and checks numbers, length and script. `POST /api/language` of `server.mjs` does the same.
- **Ask once, and pay less for what can wait** (#188). `keepAnswers(ask, store)` keeps the answers of simple choices, and `together(jobs, sendAll)` sends the questions of many films in batches.
- Fixed: a short word such as "चाँद" or "माँ" on the screen of a template was not a field, so it stayed from the sample when `create()` wrote new words.
- **The Ramayana as a series of twelve films.** Ten new parts, each in English and Hindi, join `ramayana-sandals` (part 3) and `ramayana-who-will-jump` (part 7): `ramayana-two-promises`, `ramayana-forest-is-home`, `ramayana-golden-deer`, `ramayana-jatayu`, `ramayana-friendship`, `ramayana-burning-tail`, `ramayana-shelter`, `ramayana-mountain`, `ramayana-last-arrow` and `ramayana-homecoming`. They follow Valmiki, tell one feeling each, and show nobody hurt. The first words of `idea` say which part a film is.
- **Actions that the library does not have** are drawn new too: juggling, fishing, climbing. A recipe has them in `actions`, as a few poses, and every figure can do them, also in 3D. A thing can move beside the figure on a way of its own, such as a juggled ball.
- **A channel keeps what was drawn for it.** `planSeries()` also draws up to four things that a story needs again and again, such as a rope or a water tanker. `remember()` keeps every new animal, place, thing and action of a film, and a later film that asks for "old rope" gets the same rope, without a question to the model.
- **A new thing gets its place.** When nothing stood for it, or only an emoji, the model says who holds it or where it stands, and the emoji goes away. An action or a place can bring a thing of its own, such as the rope to climb.
- **Night is dark in a place of the film's own.** A place with a pale sky by day looked like fog at night. A film that was made before 2.39.0 keeps its picture.
- **A tall animal keeps its head.** In a close shot of somebody beside a camel or a giraffe, the picture gets wider until both faces are in it. A film that was made before 2.39.0 keeps its picture.
- **One home for the craft of a film** (#189). The rules for story, acting, camera, light, place, sound and cuts are in `film-craft.js`. The new skill `film-craft` and the questions to the model use the same ones, and `craftRules(["camera", "light"])` gives them for a question of your own. The questions of the library did not change.
- **Every new film is filmed like a real one** (#186). `create()`, `direct()` and `directScript()` now cut each talk: closer on a strong line, and to the face that listens. One person alone gets one step closer. Shots with something to read, and shots with a framing of their own, stay as they are. `change.coverage` chooses `"cinema"`, `"reel"` or `"action"`, and `"none"` leaves the pictures as before. Saved films and templates do not change.

## 2.38.0

Old recipes draw exactly the same pictures, and every older name still works.

- **Films in a 3D material are printed the careful way again.** In 2.37.0 new films got the fast way by themselves, and faces that are close to the camera got rough edges. `printing.quality = "auto"` now means `good`. `--print fast` is still there for a quick version.
- **Ten more kinds of story,** each in English and Hindi. `the-long-goodbye-live` is live sports commentary on a small moment at home, `the-coin-that-came-back` follows one thing from hand to hand, `you-will-miss-one` is a game with two pictures, `auction-of-five-minutes` sells what money cannot buy, `museum-of-the-year-2126` explains today's things in a hundred years, `storm-in-the-kitchen` is a weather report about one family, `a-call-from-yourself` is a call from many years later, `recipe-for-a-friend` is a cooking recipe for a feeling, `meeting-at-two-am` is an office meeting inside a body that cannot sleep, and `one-too-many-in-the-dark` is a power cut.
- **Only eyes in the dark.** The new scene `dark` shows pairs of eyes on a black picture, and the light can go on at the end.
- **A series in a template** (#215). `series` now also works for a template that is filled with words, in `create()` and `produce()`. The people of the series play its roles, the main one first, and its places and style are those of the series. A host needs no code for this. What a person chose in `change` still wins. If you already put the series onto the roles with `change.characters`, those roles stay as you set them.

## 2.37.0

Old recipes draw exactly the same pictures, and every older name still works.

- **The universe of the Gita and the Mahabharata.** 157 characters in natural proportions, 20 places, 41 things, 25 movements, 6 pieces of music, 7 sounds and 8 drawn scenes, such as the Universal Form, the wheel of soldiers and a verse on a palm leaf. All have the tag `epic`. The skill `gita-universe` says how to use them.
- **A film directs itself.** `coverage: "cinema"`, `"reel"` or `"action"` in a film cuts each talk like an editor: the place, the speaker, closer on a strong line, over the shoulder, and the face that listens. Shots with their own framing or cuts keep them. Without `coverage` nothing changes.
- **Thoughts, silence and voices over the picture.** A line of `talk` can have `thought: true` (heard, with a closed mouth) and `wait` (seconds of silence before it). A shot can have `teller`: the character who says the caption without being in the picture. A cut can have `after`: seconds after a line has begun.
- **Films from a screenplay.** `screenplay(text)` in `scene-host.js` turns plain text into a recipe, without a model, for 30 seconds or for 30 minutes. `measure(film)` counts minutes, cuts and lines. On a computer: `node screenplay.mjs film.txt film.json`.
- **14 new templates** of the kind `devotional`, seven stories in English and in Hindi, such as `gita-first-question` and `mahabharata-karna`.
- **Every speaker has a nature and a weight.** `node record.mjs --list lines.json` now also writes `by`, `weight`, `how`, `direction` and `after` for each line, for an actor or a voice model that can act. It works for every template.
- A long template with `coverage` can be up to half an hour long. `lengths` in `catalogue.json` says so.
- **Verses of the Bhagavad Gita are quoted correctly** (#209). The library has all 701 verses in Sanskrit. A wrong word, a number that belongs to another verse, and a number that does not exist are found and put right in code, without a question to the model. When a request names a verse, the model gets its true words. `node verses.mjs show 2.47` prints a verse, and `node verses.mjs check film.json` checks any film. New in `scene-host.js`: `verse`, `findVerse`, `versesNamed`, `verseFaults`, `mendVerses` and `verseText`.
- **A template that was made in a 3D style is left out without `webgl`** (#219). `offered()` hid the style, but still offered the template and drew it flat. Films that people already have still play.
- Fixed: `adopt.mjs` took an application's own files beside the older release, such as `package.json`, for files that the new release dropped (#219).
- **Animals, places and things that the library does not have are drawn new for the story.** A camel, an octopus, a salt desert, a sunken train or a pocket watch: the model describes it in a few short lines, and the engine draws it, in every style and in 3D. `create()`, `produce()` and `planSeries()` do this by themselves. It is one small question (`effort: "low"`, `task: "parts"`), and only when something is missing. `parts: false` switches it off. `made.parts` has what is new. Put it into the series, and every episode uses it again.
- New in a recipe: `places` and `things`, next to `characters`. An animal can have a `body`: `four`, `arms`, `bird`, `fish`, `snake` or `bug`, with a neck, a hump, horns, wings or a shell. `designCharacter()` knows them too, also without a model: "a brown camel", "एक सफ़ेद घोड़ा".
- **Riding.** `on: "prop1"` puts somebody on a bicycle, a scooter or into a boat, and `on: "2"` on the back of the second one in the cast. They move together, and two can share one.
- **Fog.** The effect `fog` hides what is far away, and drifts.
- `repair()` widens a picture in which somebody looks at a thing that nobody can see.
- New in `scene-host.js`: `makeParts`, `makeSeriesParts`, `canMake`, `partsQuestion`, `partsFrom` and `placeParts`.
- **A whole channel from a person's own story** (#204). `planSeries({ premise: story })` cuts a story into episodes in its own words, with nothing lost and nothing told twice, and then goes on with new episodes. Each episode has its `part`, and `episodeInput()` hands it to `create()` letter by letter. It asks no further question.
- **The same people in every film.** When the model draws a person of the series again, they get their own look and voice back. `remember(plan, number, made)` keeps the people who are new in a film, and how it turned and ended.
- Two people of a planned series are never copies of the same character.
- **People look as the story says.** `planSeries()` now draws each person of the series: a moustache, a turban, white hair, own clothes. Animals and things still come from the library. The full question for a film has `moustache` and `bindi` too.
- **One storyteller.** When somebody tells the story as "I", `plan.teller` has the name, and `series.narrator` the voice. It suits that person, and nobody in the pictures sounds the same, if the language has another voice. `remember()` also keeps the font and the frame of the words.
- The framing `lying` goes near to the face of somebody who lies down, and the face `asleep` has closed eyes. `create()` uses both by itself.
- The narrator may say "Then Nani said," before Nani speaks. That line was written again before.
- The model is told that a picture never shows the opposite of the words: no water in a dry pond, no tall houses in a village, and no key with a face in a story about people.
- `sameness()` no longer takes two episodes of one series for the same story because they share people and places. A copy is still found.
- **Old and holy stories keep their own people** (#202). Characters, places, things and scenes with the tag `epic` are offered to the model, and matched to a name in a script, only when the film is about such a story: the kind `devotional`, words such as Mahabharata or "Lord Shiva", or a series, template or change that names one. So a Lakshmi who lost her phone is an ordinary woman and not the goddess, and an ordinary film sends no letter more. A person can still choose every part.
- **Smaller questions to the model** (#185). Making one shot again sends less than a quarter of what it did, because it leaves out the rules for hooks, stories and voices. Its answer has the same form. `once(schema)` makes a whole film about a tenth smaller too, for a host whose model knows `$ref`.
- **See what each question costs.** Every question has `task`, and `meter(ask)` counts them. `shared` marks the part that the model can remember, and `size: "small"` the simple choices that a small model may answer. A host may ignore all three. `server.mjs` uses them, and writes the real tokens of each question in its log.
- **The people of the Gita and the epics are solid too.** All 157 of them are full 3D models in `real3d` and the 3D styles: draped saris and shawls, crowns, armour, four arms and many heads, and every action and feeling of the drawings. White horses, the chariot of Arjuna, war chariots, royal elephants and the sacred cow are solid as well. Any character with a `model` of the kind `epic` gets such a body, so a pack can add its own. A hook of such a person (`behind`, `head3`, `backHead`) can say in its field `solid` what it is: `tail`, `heads`, `arms`, `horns` or `wings`. It is then a true model too.
- Fixed: in the 3D styles there is no dark line any more between the floor and the picture behind it.
- **New films in the 3D styles in a material are saved in less than half the time** (#155). A film of 25 seconds in six styles took 15 minutes in place of 32, on four processor cores. One ray of every second pixel finds the light, and the others only look at colours and edges. Films made before 2.37.0 are still drawn the careful way. `--print fast` or `--print good` picks one of the two for any film. For a website: `printing.quality` is now `auto`, which does the same, so take out `printing.quality = "good"` if your code sets it.
- **The Ramayana, drawn.** 101 characters, 35 places and 18 things from all seven books, each with its own voice: Rama as a child, a prince, in the forest and as king, Sita in four looks, Hanuman small, giant and in disguise, Ravana with one head, ten heads or twenty arms, the Vanaras, the bears, Jatayu, Garuda and many more. They act and speak with the same body as the people of the Gita. Every part has the tags `epic` and `ramayana`. Two directed films use them, each in English and Hindi: `ramayana-sandals` and `ramayana-who-will-jump`. The lines are our own words, after Valmiki.
- **A film is asked for with a schema about eight times smaller** (#205). The schema of a full film had 179 fields and 70 lists of names, and Claude refused it as too complex, so a story that somebody pasted could fail. It now has 63 fields and 10 lists, and 3,600 letters instead of 29,900. Small details come back as short lines, which the library reads. The questions for one shot and for a finished script are smaller in the same way. An `ask` that gives the answer back unchanged needs no change, and an answer in the old form is still read.
- New in `scene-host.js` for a host whose model refuses a schema: `plainly(question)` puts the schema in the text, `sizeOf(schema)` measures one, and `FITS` is the largest that the library sends. `HOST.md` says what to do.
- **Smaller questions to the model** (#185). Making one shot again sends less than a quarter of what it did, because it leaves out the rules for hooks, stories and voices. Its answer has the same form. `once(schema)` writes a list of names that is used in several places only once, for a host whose model knows `$ref`.

## 2.36.0

Old recipes draw exactly the same pictures, and every older name still works.

- **Hooks for launch films, sacred stories and long films** (#193). A launch film and an advert open with the viewer's day, not with "Introducing ...", and a price or a claim that the request does not have is found and written again. In a story that is holy to people, bait and a reward for sharing are found. All of these checks are code. A model is asked only when a line has to change.
- **A plan of chapters for any length:** `chapterPlan(900)` says how many chapters a film of 15 minutes has, what each one is for, and how often something new has to come. `create()` uses it for films over 150 seconds.
- **`watchCheck(film)`** reads any film and finds chapters without a question, and stretches where nothing new happens. `made.watch` has the result for each new film.
- New in `scene-host.js`: `KIND_HOOKS`, `kindRules`, `kindLineFaults`, `kindFaults`, `chapterPlan`, `chapterText` and `watchCheck`. `LEVELS` has one more level, `chapter`.
- **An application can offer its own voices** (#140). `steps(catalogue, picked, { voices })` puts your list in the voice step: `rows` has your voices for the language of the film, and each speaker has `best`, the ones that suit their sex and age. `requestFrom()` with the same list gives `hostVoices`, one of your voices for each speaker. Without a list nothing changes.
- Fixed: `STORY_LETTERS`, the longest story that is read, can now be imported from `scene-library.js` too, as its types say (#168).
- **A person's own logo stays free.** Big opening words that would reach the logo of `change.logo` are now a little smaller and stay below it. In a recipe this is the new `brand.clear`, so a saved film with a logo does not change by itself.
- **Own pictures stay off faces** in shots that two people fill. The picture goes between them or beside them, and when there is no good place in front, it goes behind them. A film that was saved before keeps its pictures as they are.
- **Three rows of opening words stay inside a wide picture.** New films get `open.whole`: words that would leave the picture at the top are drawn a little smaller. A saved recipe has no `whole` and stays as it is (#175).
- **The whole Sheru family is solid.** All 32 characters, small, tall and wild, are full 3D models in `real3d` and in the 22 new 3D styles: round heads that turn, manes of many locks, legs that walk, hands that hold. Faces, sizes and clothes are those of the drawings. A film whose `made.release` is older than 2.36.0 keeps the bodies it was made with. A film without `made.release` gets the new ones; write `made: { release: "2.35.0" }` in it to keep the old ones.
- **A copy of a character sounds like its original.** Every person of a planned series is a copy, and all of them got a high woman's voice, also a grandfather. A copy with its own `sounds` stays as it was. Pictures do not change. Films with such a copy get another voice when they are voiced again, unless `voices` names one.
- **Only something made up has the key `story`** in `made.problems`. Smaller faults of a story plan now have the key `plan`, so a host that holds films back for `story` lets these through.
- **The library says when it shows something else.** A story about a camel that is played by a dog now has a problem with the key `missing`, and `planSeries()` has `wanted` too. A person of a series whose character is unknown gets the nearest one, and is no longer left out.
- **Four new kinds of story,** each in English and Hindi. `cake-on-grandpas-head` is told backwards, `parcel-at-seven` is a time loop, `office-worker-in-the-wild` is a wildlife film about people, and `king-who-sold-the-night` is a tale in shadow puppets.
- Fixed: `printing` can be imported from `scene-library.js`, as `HOST.md` says. In 2.35.0 it was missing, so a host could save the 3D styles in a material only as the quick picture.
- **The types say where each function is.** The first lines of `scene-library.d.ts` name the functions that are not in `scene-library.js`, and a test compares the types with the files of a release. `lineKey` and `openSpoken` were promised but in no file: they are in `voices/scene-voices.js` now.
- **Product launch videos** (#174). A new kind, `launch`, with 60 templates in English and Hindi: teasers, reveals, app demos, prices, the maker's letter, new versions, and films for one kind of thing, such as a book, a drink or a shop. Each has a voice, and every name, fact and price is a field. The new skill `../product-launch` goes from the brief to the launch week.
- **16 scenes for a launch:** `product`, `lineup`, `layers`, `app`, `bento`, `unbox`, `wordmark`, `countdown`, `pricing`, `wipe`, `orbit`, `kinetic`, `pileup`, `release`, `keynote` and `action`. They have 20 drawn products and six kinds of screen, and take the 60 designs. A person's own photo takes the place of the drawn product in every shot, a screenshot fills the screen, and a logo takes the place of the name.
- **Your own words, pictures and logo from the command line:** `render.mjs --template ID --words words.json --picture 2=home.png@0.2 --logo logo.png --accent "#2f8f4e" --save film.json`. A picture in a film can also be a file beside it. `near`, or `@0.2`, goes close to one height of a screenshot, so that it can be read on a phone. In a launch film the colour reaches every scene, and the logo stands on the end card.
- **A translated or retold film is found** (#159). `create()` gives `made.plot`: who, what, the steps, and how it ends, always in English. It comes in the answer that writes the film, so there is no extra call. `filmPrint(film, { plot: made.plot })` keeps it as numbers, and `sameness()` compares it without a model. A new story on the same subject is not stopped. Without `plot` everything works as before.
- `habits` can name `story`: most of the last films had the same goal, trouble, turn and end.
- **Several pictures at once.** The new scene `screens` shows two to four small shots at the same moment: security cameras with a running clock, or one screen cut in two. Two templates use it, each in English and Hindi: `cat-on-camera-two` and `both-sides-of-the-wall`.
- **A secret diary.** The new scene `diary` draws one page: a date, a small moving drawing, and words that a pencil writes. `secret-diary-of-a-dog` uses it, in English and Hindi.

## 2.35.0

Old recipes draw exactly the same pictures, and every older name still works.

- **A story told in a phone chat.** The new scene `phone` draws a phone of our own design: messages pop in one by one, three dots move while somebody writes, and older messages go up. Two templates use it, `chat-the-neighbour-below` in English and Hindi, and both people have a voice.
- **Words for public pages, in English and Hindi.** Each style and each template in `catalogue.json` has `text`, with `about` (one sentence) and `long` (two or three sentences: what it looks like and what it is good for). A style also has `text.good_for` where some of its topics are tags of templates. The source is `texts.json`.
- `about` of a style is now the same English sentence as `text.about.en`, written for a viewer.
- The release stops when a style or a template has no text, or when a text speaks about files, previews or templates.
- **One home for all hooks.** `hook-rules.js` holds what a hook is on seven levels: universe, channel, series, character, episode, scene and camera. Every question to the model takes its rules from there. Each scene of a story now ends on a question, each main person hides something, and the camera keeps the answer back for one shot.
- **A series remembers its open questions.** `buildHooks()` makes them from one idea, `create({ series: { hooks }, episode })` uses them, and `made.hooks` is the list for the next film. Without `series.hooks` nothing changes for a host. See `HOST.md`.
- **Six imagined viewers choose the opening of a story.** One more small question to the model. `panel: false` switches it off. `made.hook.viewers` has the reasons.
- **The second line is checked too:** `made.hook.next`. A greeting or an explanation straight after the first line is sent back once.
- New in `scene-host.js`: `nextFaults`, `buildHooks`, `hooksQuestion`, `checkHooks`, `openHooks`, `carried`, `addFilm`, `levelRules`, `LEVELS`, `SHOTS`, `VIEWERS`, `panelQuestion`, `countPanel` and `testOpenings`.
- **A line that is written again cannot spoil the opening.** The first line that the six viewers chose stays, also when other lines are repaired, unless it breaks a rule itself. A new first line has to pass the hook rules too.
- **A film changes after a written note** (#130). `revise(film, "the lion should speak slower", { ask })` changes what the note is about and leaves the rest exactly as it was. It gives a list of the changes, and says what could not be done. It needs no pictures.
- **How a character talks and moves:** `manner(film, { lion: { pace: "slow", energy: "low", feeling: "tired", gestures: "few" } })`, with no model. `MANNERS_OF` holds the choices with their names in English and Hindi.
- **Speaking speed for each character:** the recipe field `paces`, such as `{ lion: 0.8 }`. `plan().lines` has `pace`. A film without it sounds as before.
- **Plan a series from a premise** (#131). `planSeries({ premise, language, count }, { ask, films, kinds })` gives the `series` block (cast, voices, places, style, music) and a list of episodes, each with a title, an idea, a kind and a template. Send the plan again for the next episodes. `episodeInput(plan, 3)` is the input of `create()` for one of them.
- **`stills.mjs`** in the release draws the pictures for `improve()` on a server, in a browser page of your own.
- A first line that starts with "His" or "Hidden" is no longer taken for a greeting, and the check knows more Hindi words for danger and loss.
- **A style can say what it needs.** `real3d` has `needs: ["webgl"]` in `catalogue.json`, and so has the scene `sheru-3d`. `offered()` leaves such a part out when your application does not list it. A template that was made in `real3d` stays: without WebGL it is drawn flat.
- Fixed: `adopt.mjs` could not read `--can` with a full path.
- **The tall family of Sheru Bhai.** Fourteen characters on one scale, with grown-up bodies and real heights: `tall-sheru` (205 cm), `tall-hirani` (184), `tall-shamsher`, `tall-golu`, `tall-shera`, `tall-kaalu`, `tall-bunty`, `tall-kesari`, `tall-rani`, `tall-chinki`, `tall-dadi`, `tall-barasingha`, and two new ones: `tall-mishti` (a bear who makes sweets) and `tall-bijli` (a leopard who mends engines). They stand beside the first family, which is unchanged. Use one family in a film, not both.
- `tall-sheru` wears a red gamcha and a brass bell. `tall-sheru-classic` is the same body with the sunglasses and chain of the first Sheru. Change one for the other with `--role tall-sheru=tall-sheru-classic`.
- **Four places at their height:** `sheru-ghar`, `hirani-ghar`, `jhoola-bagh` and `mishti-bhandar`.
- **Four Hindi love stories:** `sheru-bina-naam-ki-chitthi`, `sheru-maa-ko-sab-pata-hai`, `golu-chalis-dibbe-laddoo` and `shamsher-sau-rupaye`.
- `node heights.mjs` draws a height chart of the tall characters, or of any of them with `--who`.
- **Starter episodes are samples now.** Everybody who picks a series gets the same ten, so preview them and do not publish them. `starterRequest()` gives `create()` what it needs to write a channel's own episodes from the first one on. It needs the `angle` of the person. The ten samples are still in `starters.json`, unchanged.
- **Is this film too close to another one?** `filmPrint()` makes a small print of a film, with numbers in place of its words. `sameness()` compares it with the films of the channel, of other channels and of the library (`samplePrints()`), and says what to change. See "Before you publish" in `HOST.md`.
- **22 more 3D styles**, for any recipe and any template: `real-light`, `clay-3d`, `felt-3d`, `porcelain`, `brass-toys`, `wooden-toys`, `liquid-chrome`, `candy-glass`, `paper-3d`, `low-poly`, `marble`, `plush-velvet`, `knitted`, `neon-rain`, `film-noir`, `moon-mist`, `ink-cel`, `engraving`, `laser-scan`, `two-inks`, `sugar-icing` and `first-frost`. A player shows a quick picture. A saved film is drawn by our own small program with real reflections, soft shadows and fibres. It needs no graphics card and nothing to install.
- `render.mjs --print draft|good|best|off` says how carefully these styles are drawn. In your own renderer, set `printing.on = true` before you save. See "3D scenes" in `HOST.md`.
- The new skill C++ 3D Films searches the 630 looks of the open project C++ 3D Styles.

## 2.34.0

Old recipes draw exactly the same pictures, and every older name still works.

- **Real 3D.** A new style, `real3d`. Characters, props and trees become solid, places get depth, and every light of a film casts real shadows. Any recipe and any template plays in it: set `"look": "real3d"`, or choose Real 3D as the style. It is drawn with three.js in the browser, on a server and in one file, and always gives the same picture for the same time. Call `loadPictures` before the first frame, as before. Where there is no WebGL the film is drawn flat.
- **Your own 3D models.** A character or a prop in a pack can have `solid(kit)`, which builds its model from three.js shapes. It moves, talks and casts shadows with the others. The new skill Three.js Studio shows how.
- **Two templates.** "The Shadow Taller Than the Trees", in English and Hindi.
- **Make your own character.** `designCharacter({ description, photo, voice }, { ask })` gives a character that acts, talks and shows every feeling, like those of the library. Words alone need no model. Use it in `series.characters`, or in `change.own`. A photo only guides the hair, the clothes and the colours, and nobody is recognised in it. See "Your own characters" in `HOST.md`.
- **Anybody can present.** `change.host` gives a film with a presenter to any character, also one of the big cast or your own.
- **Your own pictures and logo.** `change.pictures` puts photos behind the people, beside them or under the words, in the shots where they fit. `change.logo` puts a mark into a safe corner of every shot. In a recipe, `set.picture` is new.
- **Your users' own templates.** `checkTemplate()` says whether a saved one is still good, and brings it up to date. `create()` takes `extra`, and `withTemplates()` puts them beside the catalogue for `steps()` and `requestFrom()`. `proposeTemplate()` cleans one, to offer it to everybody.
- `change.captions` takes a style from `captions` or a box from `captionBoxes`.
- New choices in `names.json`: presenter, pictures and logo. Their controls `control:picture` and `control:pictures` are in `needs`, so a website shows them when it can take uploads.
- **Episode 2 of the Sheru Bhai series**, `sheru-episode-2`: Sheru sneaks out to bring the bell home, walks into a trap, and rings it anyway.
- A new prop, `woodenpaw`: a carved lion paw that leaves false tracks.
- **Sheru Bhai, episode 3** (`sheru-episode-3`): Sheru gives up his pride for Hirani, and she makes Kaalu confess with a trick. About 85 seconds, in Hindi. Two new props are the halves of a friendship band: `bandleft` and `bandright`.
- **Every studio template now has a version that plays in the browser** (#132). Its field `browser`, in `registry.json` and `catalogue.json`, names it. Five were there already. Eleven are new: `launch-on-a-board`, `the-box-he-left`, `floor-thirteen`, `the-last-cookie`, `one-turn-one-line`, `name-in-lights`, `four-thousand-days`, `two-sets-of-footprints`, `case-of-the-quiet-city`, `your-own-tide` and `chaand-kisne-churaya`. `HOST.md` also says how to render the studio's own picture: the command, the time, what it needs and the licences.
- **`speaks`** says whether anybody speaks in a template (#132). It is `false` for `wordless-balloon`, `sheru-mook-film` and `name-in-lights`, so a host can skip the voices. In `registry.json`, `told` is now `none` for these three, and `steps()` offers no voice or spoken language for them.
- **Shapes and lengths of each template** (#134): `format`, `mode` and `lengths` in `catalogue.json`, and **`shapeFor(template, seconds)`**, which gives `{ format, mode, seconds }`. The rules are in one place, `engine/lengths.js`.
- The gallery has a button on each studio template that opens the version for the browser.
- **An application can take new releases by itself.** `adopt.mjs` in a release compares it with the one that you have, and says switch or stay. See "Take new releases by itself" in `HOST.md`.
- **What a template needs:** `needs` on every template in `catalogue.json`, such as `input:picture`, `webgl` or `silent`. `offered(catalogue, can)` leaves out what your application cannot do, also things that it has never heard of. `needsOf(template)` says it for a template of your own.
- **A screen can show a choice that it does not know.** Each step of `steps()` has `control` (how to show it) and `key` (where the answer goes).
- `code` on every template in `catalogue.json` changes when its film changes.
- A release stops when it does not keep a promise of the release before: a part, a field, an input or a function that is gone.
- `catalogue.schema.json` lists the known values of a field as examples and not as the only ones, because more may be added.
- **Shots that belong together.** The instructions for writing a film now ask for one object that travels through it, shots that lead to each other, one quiet moment before the peak, and sounds with a visible cause. No drawing code changed.
- **Lines that break a rule are repaired, and the film does not fail** (#126). `create()` finds a character who speaks as a narrator would, a line that is too long or was cut, a wrong script and too many big words at the start, and writes only those lines again. `problems` holds what could not be repaired.
- **`check` for a host's own rules:** `create(input, { check, … })` repairs the lines that break them in the same way.
- New in `scene-host.js`: `mend` and `faultsOf`, for films that did not come from `create()`.

## 2.33.0

Old recipes draw exactly the same pictures, and every older name still works.

- **Tell your own story.** `create({ prompt, story: true })` understands a rough story, completes and repairs it, and designs the film from it, with no template. The plan comes back as `story`, with what was added and what only the teller knows. A true story gets no made-up facts. A request of 40 words or more that tells a story gets this by itself, with one more question to the model; `story: false` switches it off. A finished script, also one from another AI, is read and repaired in the same way: good lines stay word for word, and `story.changed` lists the others. See "Somebody's own story" in `HOST.md`.
- **A blueprint to copy.** `blueprint.json` in the release holds one short prompt, in English and Hindi, that a visitor gives to any AI. The answer comes back in a form that `create()` reads by itself. `readBlueprint()` checks a paste without a model, and gives the channel and its episodes. A story without the blueprint works as before.
- **Every film says how it opens.** `create()` gives `hook`: the first line, what is plainly wrong with it, and other openings. A broken first line is sent back to the model once.
- The rules for writing have a clearer method for the first line: enough for a guess, and one part held back.
- New in `scene-host.js`: `understand`, `storyQuestion`, `checkStory`, `storyText`, `isStory` and `hookFaults`.

## 2.32.0

Old recipes draw exactly the same pictures, and every older name still works.

- **One place for the names and the order of the choices: `names.json`.** It has the name of each thing in English and Hindi (kind, language, template, words, character, place, style, voice, music, captions, colour, shape and the rest), and two ways to a film: from a template, and from a person's own story. A release has them in `catalogue.json` as `names` and `ways`, and `NAMES.md` shows them as a page.
- **`steps(catalogue, picked)`** says what a screen shows: each choice in order, with its options, the value it has now, and what does not fit. **`requestFrom(catalogue, picked)`** turns the choices into the call of `open()` or `create()`. Both are in every bundle. `rowOf(recipe, catalogue)` describes a film without a template in the same way.
- **Every role can have another character.** `change.characters` takes `{ owl: "panda", girl: "cast-0042" }`, for a template and for a script. `change.voices` works for a script too.
- `catalogue.json` has new fields: `shapes`, `versions` of a template (its id in each language), and `defaults.roles` and `defaults.place`. Moods, lengths, spoken languages, shapes and engines have Hindi labels.
- The build stops when two parts of a list have the same label, when a Hindi label is missing, or when a list has no name.
- The gallery uses these names, sorts by kind first, and lets you change every character of a template.
- Fixed: `change.place` did nothing in some templates that also have drawn scenes.
- **Two new kinds of films**, each in English and Hindi, with no change to the engine:
  - `you-choose-the-call`: the viewer chooses A or B before the count ends, and then sees both endings.
  - `sing-the-rain-song`: a rhyme with a chorus that comes back, where the words light up as they are said. It is spoken, not sung.

## 2.31.0

Old recipes draw exactly the same pictures, and every older name still works.

- **One word, style, for the art style** (#120). `change.style` and `series.style` work everywhere that `change.look` and `series.look` do: in `fill()`, `open()`, `create()` and the package of a host. `render.mjs` has `--style`. The older `look` stays as another name for it.
- The pictures of the styles are in `previews/parts/styles/`. A release also has them at the older path, `previews/parts/looks/`.
- `changes` in `registry.json` has a row `style`. The row `look` is marked `deprecated`, so leave it out of a screen.
- A finished recipe still has the field `look`, because `style` in a recipe says how the story is told. Entries below this one say "look" for the same thing.
- Fixed: a design such as `old-atlas` in the `change` of a package with a template was replaced by an art style. It is used now.

## 2.30.0

- **All nine upright members of the Sheru family are in real 3D now**: Hirani, Bunty, Rani Maa, Shera and Kaalu join `sheru-3d`.
- **Three new characters:** `chinki` (a squirrel who reports the news), `dadi` (an old tortoise with riddles) and `barasingha` (a wise stag), each with a voice of their own.
- **Six new Hindi films:** Sheru meets Hirani in 3D, Kaalu's threat in 3D, Jungle News, a riddle, a lesson from Baba, and episode 1 of the series, about a minute long.
- `HOST.md` says how long 3D takes to draw without a graphics card.

## 2.29.2

- The pictures of the 29 looks are 600 x 900 instead of 200 x 300, at the same path, so that they are sharp on a gallery card (#116).

## 2.29.1

- **Every member of the Sheru Bhai family has one voice of his or her own**, the same in every Hindi film. Before, the voice could change from film to film.
- **3D characters speak as themselves.** With `speaks` in the scene `sheru-3d`, the caption is said by that character, in his voice, and his lips move. Without it the narrator speaks and all lips rest.

## 2.29.0

- **The family of Sheru Bhai**: a whole jungle series of grown-up animals. Nine who walk upright and talk (Sheru the lion, Hirani the deer, Bunty the monkey, Shamsher the tiger, Golu the bear, Raja Kesari, Rani Maa, Shera the panther, Kaalu the hyena), five real animals on four legs, and four places: Sheru's Adda, the lotus pond, the tea stall and the dark hills.
- **Real 3D in the browser**: the scene `sheru-3d` shows four of them as 3D models with light, shadow and moving lips. The 3D engine loads only in films that use it.
- **Eight new looks** for every film: `watercolour`, `chalk`, `neon`, `riso`, `truckart`, `embroidery`, `silentfilm` and `filmposter`.
- **17 new Hindi templates**, each a different kind of film: comedy, 3D advice, film trailer, truck shayari, love story, folk tale, shadow play, disco, silent film, school, video game, family drama, greeting, duel, mystery and a quote.
- New scene `sheru-card`, a title card for silent films. A scene can now load what it needs before the first picture.

## 2.28.0

Old recipes draw exactly the same pictures.

- **Natural voices for any film in 17 Indian languages:** `--provider svara` for `render.mjs`, and `act/svara.py --serve` for a host. Hindi, Bengali, Marathi, Telugu, Kannada, Tamil, Gujarati, Malayalam, Punjabi and more, with feelings.
- A `provider` for `speak()` may also give `mouth`, the shapes of the lips.
- A `picture` input may be a whole picture as data (`data:image/…`), also on a board or a timeline. Before, a long one emptied the shot.
- `act/hindi.py` is now `act/svara.py`.
- Five true stories that only the Documentary Studio could make now also play in the browser, in English and in Hindi: the man who sold the Eiffel Tower, one vote under water, Einstein in your phone, the Earth in 24 hours, and the letter from Madras. Each names its sources. There are 331 templates.

## 2.27.0

Old recipes draw exactly the same pictures.

- **Hindi films have voices that act, with an Indian accent.** `act/svara.py` records each line with Svara-TTS v1 by Kenpath (Apache-2.0), in several takes, and keeps the one that a listener understands best. The workflow does it for all Hindi templates. `record.mjs --acted` puts the lines into the film, with words and lips in time. A line that you write yourself on the page still has the free voice of before.
- `openActed()` gives such lines to `speak()`. `record.mjs --list` writes every line of a language.
- The writing rules ask for the contrast under an opening, for a second line that pays it back, and for facts in their true size. Thanks to Hook Master by Liam Johnston (MIT), which is now in the studio, too.

## 2.26.0

Old recipes draw exactly the same pictures.

- **Stronger openings in every kind of film.** Before, explainers, quizzes, news and comparisons began with a quiet chart. Now 118 templates start with something that happens on the screen, a stronger first line and big words. The big words are a new field, `big`, in the templates that people fill in.
- The rules that `create()` and `direct()` send say the same, and the model writes six first lines before it chooses one.
- `open.clear` darkens the picture behind the big words. `lint` has a new warning, `words-on-words`, and `repair` sets the field.

## 2.25.0

Old recipes draw exactly the same pictures.

- **The films of the gallery have their voices recorded.** One click plays a film with its voices, in less than a second and without the 130 MB. The sound and the lips are the same as before. When you change a word, only the lines with new words are recorded.
- `record.mjs` records the templates, and `speak(film, { ready })` uses the recordings: `ready` comes from `openSpoken(folder, id)`. `lineKey(line)` tells whether a recording still fits a line. The workflow "Record the voices" keeps them up to date, as `spoken.zip` in the release `film-voices`.
- On your own computer the example page gets the recordings and the voice files from the public gallery, when they are not there yet.

## 2.24.2

- **On the example page the film talks after one click.** The button "Play with voices" is on the picture, and the page remembers the choice: every film that you open after that talks by itself. **Sound on** starts the voices, too. Without the voice files you hear the music and the sounds, and the page says how to get the voices.

## 2.24.1

- **`create()` never gives back a film of the sample's words.** If more than half of the fields are still empty after all tries, it throws an error with `code: "no-words"`, the names of the empty fields and the start of the answer. Before, it returned the film and named the empty fields in `problems`.
- It also understands an answer that a router has wrapped: `words` as text, as a list of `{ key, value }`, one level deeper, or next to the title.

## 2.24.0

Old recipes draw exactly the same pictures.

- `skills.json` has a new category, `publish` (After the film), with six skills: Publish Kit, Thumbnail and Cover, Before You Post, Series Planner, What to Change Next and Another Language. All but one run on a website with only the Claude API.
- The model knows that a thing can have a crack.

## 2.23.0

Old recipes draw exactly the same pictures.

- **`improve()` makes up to five weak shots again** (it was three), and all at the same time, so it takes less time.
- **An answer that cannot be read is asked for once more** in films that are written whole. The example server says what went wrong instead of "Something went wrong", and on your own computer it adds the `reason`.
- Things that you design can have a crack: `extras: ["crack"]`.

## 2.22.0

Old recipes draw exactly the same pictures.

- **Six long films in chapters,** 4 to 5 and a half minutes each, 16:9: a tale (`long-lantern-keeper`), a money explainer (`long-money-grows`), a countdown with two neighbours (`long-seven-habits-countdown`), an episode of a detective series (`long-series-episode`), a documentary about Voyager 1 (`long-documentary-voyager`) and a story for children (`long-kids-little-cloud`). The facts about Voyager 1 come from NASA and were checked in December 2026.
- `create()` offers long templates only when `seconds` is over 150, and then only these.
- **Four more shapes for your own characters:** `pot`, `cup`, `bottle` and `leaf`. A talking pot no longer has to be a drop.
- `lint` does not warn any more when somebody runs, walks, hops or flies out of the picture on purpose.

## 2.21.0

Old recipes draw exactly the same pictures.

- **Claude looks at the pictures.** Until now a film that was written from nothing was only checked in code. `improve(film, images, { ask })` sends one picture for each shot and gets back what a viewer would notice: a woman drawn as an uncle, flats in an old village, a smile at a death. It makes up to three weak shots again and gives a person another look. No word changes, and a new shot is kept only when the check finds no more wrong with it than before.
- `lookTimes(film)` says which moments to draw. `ask` gets the pictures as `images`.
- The example page does this by itself for every film that is written whole, through `POST /api/look`. It costs one more question with pictures, and one for each shot that is made again.

## 2.20.0

Old recipes draw exactly the same pictures.

- **Four more devotional shapes, each in English and Hindi:** the origin of something holy (`origin-of-a-river`), what a name means (`meaning-of-a-name`), a teaching story (`teaching-three-doors`) and an old story lived by children (`retold-for-children`). Each names its source, and no god is drawn.
- **Four more first episodes for a series, each in English and Hindi:** a family kitchen (`series-midnight-cook`), an office (`series-bottom-drawer`), two flatmates (`series-third-flatmate`) and a first day at school or college (`series-first-day`). All lines are fields, so episode 2 starts from the same template.
- **`lint` has a new error, `unheard`:** in the style `narrator` nobody hears what people say in `talk`. `repair` changes the style to `story`, where the narrator and the people both speak.
- The description of `nachiketa-aur-yam-en` is in English.

## 2.19.0

Old recipes draw exactly the same pictures. This release comes from four more films made with the real Claude API.

- **Long films no longer fail with "The answer was too long".** The model thinks before it answers, and that counts towards `max_tokens`, so a story in Hindi ran out of room. The example server now allows 48,000 tokens (`MAX_TOKENS`), reads the answer as it arrives, and tries once more with less thinking.
- `ask` also gets `effort`. It is `"low"` for the question that only chooses a template: pass it on as `output_config.effort`.
- **`lint` has a new warning, `card-on-face`:** a list, a comparison, a chart, a map or a quote that hides a face. `repair` shows the people smaller, below the card.
- **`repair` also ends a still shot** (`frozen`) with a cut to a closer picture. `create()` repairs every film that is written whole.
- **The shape of the film follows the request.** "For YouTube" gives a wide film. A film that is written whole is vertical when nothing is said, also when its template is square.
- The skills for true stories, greetings and comparisons are sharper: a record is named exactly, a grandmother is not called by her name, and every round has a winner.

## 2.18.0

Old recipes draw exactly the same pictures. This release comes from the first films made with the real Claude API.

- **Films that are written whole have room.** A story, a film for kids, a true story or a devotional one has at least five shots, and people speak for themselves. `seconds` in the request sets another length.
- **They also list their facts.** Before, `facts` was always empty for them.
- **A claim with a number, and one that is less than common knowledge, is marked `check`,** also when the model was sure.
- The title, the lines and the sounds of a sample are not taken over: a title or a line that is the same goes back to the model once.
- The quiz counts down or gives a hint before the answer. In Hindi it no longer reads out "ए, बी, सी, या डी?".

## 2.17.1

- **Fixed in `server.mjs`:** it refused `reading.js`, so the page opened and none of its buttons worked. The checks now open the page in a real browser and make a film.
- **Fixed in the example page:** an idea went into the template of the example that was open, because the page took it for the visitor's choice. Now Claude chooses, unless the visitor picks a template or a type of video.
- The page shows the type, the shape that was used, and the facts to check.
- `create()` takes the name of a language as well as its code: "Bengali" or "bn".

## 2.17.0

Old recipes draw exactly the same pictures.

- **One sentence in, a finished film out.** `create({ prompt }, { ask, films, kinds, skills, catalogue })` in `scene-host.js` chooses the type of video and a template, writes every word, checks the answer, and sends mistakes back to the model. `ask` is your own access to the Claude API.
- **A skill for each of the 15 types of video,** in `type-skills/`: how to choose the shape, how to write it, what goes on the screen, what to check, and what never to do. They are also in `type-skills.json` for your own prompts, and Claude uses the same files in a chat.
- The check finds fields that are empty or too long, a wrong script, an answer that does not match its number in a quiz, and words of the sample that stayed. `openTemplate()` opens the fixed lines of a template too, so that nothing of the sample is left in a film about something else.
- `facts` in the answer lists every claim, with `given`, `sure` or `check`. Pass `facts` in the request to allow only your own checked facts.
- `catalogue.json`: `skill` for each kind, and `writes` for each template: `words` when the fields hold the film, `whole` when the film itself is written. `max` is exact for fields in a layout, and often higher than before.
- `server.mjs`: `POST /api/film` and `/api/create` take `type`, `facts`, `avoid` and `tone`, and return the same.

## 2.16.0

Old recipes draw exactly the same pictures. Ten quiz templates changed: see the third point.

- **13 new shapes, each in English and Hindi**, which complete the first batches of #56, #60, #61 and #62. Quiz: four options from easy to hard, guess the picture, fill in the blank, rapid fire. Comparison: the price of one use, then against now, the surprise winner. Documentary: one place then and now, a life in five cards. Presenter: one question, three reasons, step by step, and a piece of news explained.
- **Two new layouts:** `guess` (a dark shape of a prop and a clue, then the picture and its name) and `blank` (a sentence with `___`, and the word drops in). `quiz` also takes `round`, a small label on top.
- **An answer opens when the voice says it.** `when: "word"` in the layouts `quiz` and `reveal` waits for the first *marked* word of the spoken line. `guess` and `blank` do so by themselves. The quiz templates of 2.11 and 2.13 use it now: before, the voice said the answer first.
- `{{per(price, times)}}` in a caption or a slot is a price divided by how often a thing is used.

## 2.15.1

- **Fixed: a thin band across the map of the scene `journey`** (#95). It was one island of Fiji on the date line, drawn all the way around the world. Maps that reach about 17 degrees south lose that band, and nothing else in them changes. Of the templates, only `explain-journey-hi` and `explain-journey-en` look different. The owner agreed to this change to old pictures.

## 2.15.0

Old recipes draw exactly the same pictures.

- **The second batch of explainers.** Ten templates, five in English and five in Hindi: where rain comes from (the monsoon in Hindi), what happens to your lunch, where it rains the most, how long people live, and the world as 100 people.
- The scene `cutaway` has two more drawings: `rain` and `digestion`, with five parts each.
- Three new scenes: `spots` (a real map with a circle for each value), `trend` (a line over the years) and `crowd` (a hundred little people in groups). They take `design` like the other explainers.
- The numbers come from the World Meteorological Organization and climate averages of 1991 to 2020 (rain), the United Nations, World Population Prospects 2024 (people), and Our World in Data (how long people live).

## 2.14.0

Old recipes draw exactly the same pictures.

- **Who speaks, and with which voice.** In `catalogue.json`, `defaults.speakers` of each template lists everybody who speaks, in order: `id`, `label`, `voice`, `sex`, `age`, `pitch`, `pace` and how many `lines`. A host can give each of them another voice.
- `change.voices` sets a voice for each speaker: `{ narrator: "am_adam", owl: "bm_george" }`.
- `linesOf()` also gives `pitch`, `pace` and `effect` for each line.

## 2.13.0

Old recipes draw exactly the same pictures.

- **Every kind of video now has six or more templates in English and in Hindi.** There are 48 new ones. Hindi had none for news, one for comparison, and few or none for products, greetings, comedy and documentaries. A test keeps it that way.
- **28 films in a second language**, with the same pictures and their own words: 25 in Hindi (greetings, products, comedy, motivation, documentaries and more) and three in English.
- **Ten new shapes, each in English and Hindi:** three headlines, one story explained, the weather, a match report, good news, true or false, odd one out, more or less, three rounds, and the meaning of a festival.
- The news templates show made-up news from an invented town, with "Sample news" on the picture. Their prompts ask for real, checked news in its place.

## 2.12.0

Old recipes draw exactly the same pictures. Some templates have other music: see the last point.

- **Ten starters for a channel** (#71): personal finance, business stories, science for kids, scams, history, what-if science, comedy, micro-drama, AI and tech how-tos, and languages. Each is a series with a fixed cast, place, design and goodbye, with one template in English and one in Hindi, and its **first ten episodes written out in both**. They are in `starters.json`, and in `catalogue.json#starters`.
- `build.mjs` fills every template with every episode, and stops when a word is missing or does not fit.
- A date in the layout `timeline` may hold a time: "9:02: the ships open fire".
- **Fixed: 28 templates named a song that does not exist**, so they played `happy`. They play `lofi`, `calm` or `festive` now, and a recipe with an unknown song gets a note.

## 2.11.0

Old recipes draw exactly the same pictures.

- **27 layouts for words on the screen** (#66): hook, statement, big number, points, steps, compare, before and after, myth and fact, quote, new word, question, reveal, dates, bars, meter, score, verdict, somebody speaks, chat, recap, chapter, cause and effect, quiz, parts of a whole, tip or warning, ranking and call to action. A shot uses one with `scene: { draw: "layout", options: { layout, design, … } }`. Each has named slots with a limit, in `parts().layouts` and in `catalogue.json#layouts`.
- **60 designs** for them: a background that moves, colours, cards and a way to write titles. Every layout works in every design. They are in `parts().designs`, and in `catalogue.json#styles` with the engines `words` and `explainer`.
- **The explainers have a style picker now.** `open(template, { style: "old-atlas" })` draws any explainer or word film in that design. Without a style, an explainer keeps its own colours.
- **`layoutFilm({ title, design, scenes })`** makes a narrated film from a script that says for each scene what is spoken and what is shown.
- **`lint` checks the slots**: a text that is too long, a list with too many items, an empty slot, or a name that does not exist.
- 12 templates of the new visual type and engine `words`, in English and Hindi: myths, one number, a quiz, tips, a word and a case.

## 2.10.0

Old recipes draw exactly the same pictures.

- **Explainers: a new visual type, and a new engine in `catalogue.json`** (#84). 21 templates in English and Hindi: a service step by step, savings that grow, prices then and now, where an EMI goes, how a scam works, two sides compared, the inside of a phone, an air conditioner and an engine, a journey on a map, a timeline and a countdown. Each one is a shape that takes words, numbers and pictures.
- **Nine drawn scenes** for them: `flow`, `growth`, `loan`, `prices`, `versus`, `ranking`, `signs`, `journey` and `cutaway`. `at` says which step is shown, and the scene moves there from the step before. `tone` is `night`, `paper`, `leaf` or `alarm`.
- **Sums in templates.** `{{sip(monthly, rate, years)}}` in a caption becomes "50 lakh rupees". Also `sipin`, `sipgain`, `grow`, `inflate`, `emi`, `firstinterest`, `interest`, `total`, `say`, and `show` for a title. They are in `engine/money.js`.
- **The value `-` leaves a step out.** An input with `optional: true` may get it, and then its shot, step or row is gone. So one template makes a film of 3 to 6 steps.
- `journey` has real coast lines from Natural Earth (public domain), finer in South Asia. It shows no borders.
- `lint` no longer says that all shots look the same when every shot is a drawn scene.

## 2.9.0

Old recipes draw exactly the same pictures.

- **`catalogue.json`: one file for all the screens of an application** (#84). Kinds of video, templates, styles, characters, places, props, scenes, captions, music, sounds, voices and fonts, each with an id, labels, tags, a picture or a sound, and `since`. A template says its kind, engine, styles, speakers, defaults, what can be changed, and how many letters fit in each input. `files` gives the size and sum of the films, the cast and the engine. Its shape is in `catalogue.schema.json`. It is only in a release.
- **`open(template, options)`: one way to open any template and record the canvas yourself.** It gives `ready`, `seek(t)`, `canvas`, `duration`, `lines` and `cues`. `linesOf(template)` gives the words for the voices first. See "Record it yourself" in `HOST.md`.
- **Fonts are in the release**, with their licences: every font of the library, Hindi letters, and one font for each of 12 other scripts. `open()` loads them from your address and never from another one.
- Hindi labels for characters, places, props, styles, lights, effects, captions, music, sounds and template titles.
- Three more sounds as files: the quiet background of `day`, `night` and `rain`.
- Fixed: since 2.7.0, `parts().formats` holds the kinds of reel and not the shapes, so `format` in `schema.json`, `recipe.schema.json` and the types listed the wrong values. The shapes are now `parts().shapes`. `Package` has `mode` and `title` (#87).

## 2.8.0

Old recipes draw exactly the same pictures.

- **A release now holds every picture, clip and sample** that `registry.json` names, at the same path (`previews/`, `samples/`, `media/clips/`), counted from the top of the release. `SHA256SUMS` covers all of them, so an application can serve them from its own address (#84).
- **13 more art styles for `look`:** `ink`, `spotlight`, `popup`, `blocky`, `candy`, `glass`, `madhubani`, `warli`, `miniature`, `inkwash`, `woodblock`, `blueprint` and `anime`, 21 in all. The folk styles are drawn from simple motifs, and copy no artwork.
- In the registry, a look has `suits`: six templates that show it at its best.
- **A new drawn scene, `dayarc`:** the sun moves over one day and stops at each hour. **A new place, `machineroom`.**
- Four new templates made for these styles, 162 in all.
- For your own look with `register`: `night` is the sky after dark, and `limb` the colour of an arm or a leg.

## 2.7.0

Old recipes draw exactly the same pictures.

- **Formats and advert shapes by name:** `parts().formats` (11 kinds of reel) and `parts().adverts` (10 shapes with their beats), each with a `template` that has this shape. `parts().deliveries` maps four ways of telling to `style` and `closed`. All of it is in the registry too.
- **Three sets for a presenter:** the places `creatorstudio`, `studydesk` and `podcastroom`. `parts().presenters` says which framings suit each one.
- **13 new templates,** 158 in all.

## 2.6.0

Old recipes draw exactly the same pictures. A script that is staged again puts its `screen` text in another place.

- **Text on the screen keeps off the faces.** `place: "clear"` for a title or a number looks for a free place above, below or beside every face while it is shown, and makes the card smaller when it must. The `screen` text of a script uses it.
- `lint` has a new warning, `face-covered`, for any title or number that covers a face. `createFilm(...).faces(shot)` gives the boxes.
- `description.speakers` in the registry counts the characters who really have a line, and `description.voices` names them, with `narrator` for the narrator.

## 2.5.0

Old recipes draw exactly the same pictures.

- **A cast of 2,400 people:** `who: "cast-0001"` to `"cast-2400"`, in a shot, in `host`, in a series and in `change.hero`. They come from 12 regions, in three ages, with 30 jobs. None of them is a real person. The number decides everything, so nobody changes in a later release.
- `castMember(index)`, `castById(id)` and `browseCast({ region, role, age, sex, words, from, count })` for a picker. `cast.json` is the list, and `previews/cast/` has 24 sheets with 100 faces each: `cast` in `registry.json` says how to find a face.

## 2.4.0

Old recipes draw exactly the same pictures.

- **Four more styles for `closed`:** `punch` (bold capitals, and each word lands when it is said), `clean` (a tidy line), `keyword` (only the word that matters, big in the middle) and `keypop` (every word alone, with a jump). They use the word times of `speech` when it has them, and an estimate otherwise.
- **Playbooks for writers:** `parts().playbooks` and `parts().structure`, also in the registry, and `playbookText(ids)` for a prompt. The kinds of hook, proof, middle and ending have fixed ids. The director uses the same rules.
- `scriptCheck` also gives `structure`: `{ mode, hook, proof, process, cta, answer, tips }`. The score is the same as before.

## 2.3.0

Old recipes draw exactly the same pictures.

- **Documentaries that the engine draws.** A shot can be a whole drawn scene instead of a place with people: `scene: { draw: "board", options: { ... } }`.
  - `board`: one camera over photos, portraits, film frames, papers, dates, numbers, notes and maps, joined by a thread. A photo can be your own picture, or a place of the library with characters in it, and `old: true` makes it brown.
  - `route`: a line from place to place on a real map. `globe`: the earth turns from place to place. Places have `name`, `note`, `lat` and `lon`. The maps show land, and no borders.
  - `timeline`: years on a line, with a few words and a picture.
  - They are in `parts().scenes` and in the catalogue as `scenes`, each with `fields`, a `sample` and a preview. With `full`, the director can ask for them.
- **A 3D style:** the look `soft3d`, with round shapes, soft light and no outlines. Every recipe can use it.
- **Twelve new templates:** six documentaries and six 3D films, 145 in all. A template in the registry has `plays`: `browser` (the engine draws it) or `studio`. Use it instead of `visual` to know what your page can play.

## 2.2.1

Fixes for hosts that send a finished script. Films that are already saved draw the same pictures. A script that is staged again without a model can get another place or another cast.

- **No word is lost in silence.** A script with a line that a short film cannot hold gets the long limits by itself. `normalise` has a note when it cuts a line. The package also takes `mode` and `title`.
- **`change` works for a script and for a prompt**, not only for a template: `hero`, `place`, `look`, `music`, `accent` and the others. A model gets the same wishes. A change that cannot be used has a note.
- **A title is not a second person:** "the lion, king of the jungle" shows a lion and no king.
- **A place that the script or `shows` names** comes before the home of the series, and before what happens there: a lion asleep in a forest is in the forest and not in a bedroom. A scene that names no place stays where the story was.

## 2.2.0

Old recipes draw exactly the same pictures. **What changes for a host:** a sentence that names a deer, a crow, a tortoise, a hunter, a bell or a net now gets that part, where the simple staging used another animal or nothing before.

- **New characters:** `deer`, `crow`, `tortoise` and `hunter`. **New props:** `bell`, `net`, `matka` (a clay water pot) and `pebbles`.
- **New choices for your own characters:** the hat `feather`; for animals `antlers`, `shell` and `spots` (a colour each), the ears `leaf` and the tail `fan`.
- A pack that already has a part with one of these names keeps its own. This is true for every part that comes after 2.1.0.
- The test that compares the first picture with the later ones also runs with the graphics card on.
- **15 new templates:** six true stories, six for children and families, and three fables that use the new parts.

## 2.1.0

Old recipes draw exactly the same pictures. **What changes for a host:** a narrated script that is staged without a model now has people and things in it, so its plan and its `code` are different from 2.0.0. Plans that a host has saved do not change.

- A scene of a script can have `shows` (what the viewer should see, a guide for the staging) and `screen` (a short text for the screen). A field that the library does not know gives a note.
- **Staging without a model:** whoever a line of the narrator names is on the screen, and does what the line says. A line that names nobody has the people of the line before, the main character of the series, or a storyteller. `empty: true` in the package leaves the place empty.
- A character, place or look that a package names and the library does not have gets the nearest one, such as a rabbit for a deer, and is in `wanted`, with or without a model.
- `lint` warns about a shot with nobody and nothing in it, also when it has a caption.
- `settle(film)` waits until the film draws the same picture every time. `render.mjs` does this before the first frame, and says what was different.
- The soft glow is drawn the same way from the first frame at each picture size.
- **New files in a release:** `scene-host.js` (`produce`, `plan` and `redo` in one file, with the library in it), `scene-library.global.js` (a classic script for a page that holds the engine inside itself), and `host.schema.json` beside them.

## 2.0.0

Old recipes still draw exactly the same pictures: all 78 cartoon templates of 1.0.0 were compared frame by frame, with no difference. **What changes for them is the sound:** every film now has the same loudness, the music makes room for the voice and for the turn of the story, and it ends on its home chord.

**New in a recipe** (every field is optional)

- `look`: seven art styles. `characters`: people, animals and things that the recipe designs. `voices` and `say`: a voice for a character through the film, and how to say a name.
- `mode: "long"` with `chapters`, for up to 400 shots. `brand`, with a logo, a handle and an end card.
- In a shot: `framing`, `focus`, `cuts`, `speed`, `pairs`, `elements`, `set`, `scene`, and the camera `scene`.
- For a character: `beats`, `holds`, `wears`, `intensity`, `facing`, `look`, `depth`. In `talk`: `action` and `react`.
- `made`, `meta`, `version` and `uses`.

**New parts:** 49 places (72 in all), 144 props (195), 29 actions (60), 6 faces (19), and 24 templates.

**New tools**

- `lint`, `repair`, `scriptCheck` and `openings`. `timing` and speech as plain data, without a browser.
- `film.shot(i)`, `film.still(i)`, separate sound tracks, and voices from another engine.
- `directScript`, `stageScript`, `series`, takes, and redoing one shot. `toTemplate`, `vary`, and swapping the hero, place and look of any template.
- `render.mjs`: one shot, a range of frames, several workers, a preview, a poster, a cast sheet, separate tracks, work without a network, `--fast` for compressing in the browser, and `--provider` for other voices: `supertonic` (ten free voices in 31 languages), `speech-app` (Voicebox, Mirli, VoiceStudio and similar apps) and `voice` (any program). A `.vtt` caption file that says which release and template made the film.
- `charai.mjs`: the people of a recipe as side-view characters for CharAI.
- `register()` and packs. A catalogue with a picture or sound for every part. Types, a recipe schema, and one-file bundles. `compare.mjs` and `check.mjs`. `HOST.md`.

**Changed**

- `schema()` asks the model for `look` and `wanted` as well. A stored copy of the old schema still works.
- `engine/draw.js` is the library without voices. `engine/index.js` still has everything.

## 1.0.0

The library before it had versions: the state of `dev` up to 25 December 2026.
