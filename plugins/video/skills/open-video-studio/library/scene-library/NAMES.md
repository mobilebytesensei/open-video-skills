# Names, and the order of the choices

Made by `build.mjs` from `names.json`. Do not edit this page. A host reads the same from `names` and `ways` in `catalogue.json`, and "Choose, in one order" in `HOST.md` shows the two functions that do the work.

## Two ways to a film

**Start from a template** (टेम्पलेट से शुरू करें). Choose a finished film and make it yours.

1. Kind
2. Language
3. Template (needed)
4. Words
5. Characters
6. Presenter
7. Place
8. Style
9. Your pictures
10. Voices
11. Music
12. Captions
13. Colour
14. Logo
15. Shape

**Start from your story** (अपनी कहानी से शुरू करें). Tell us your story. The film is written for it, and everything you leave empty is chosen for you.

1. Your story (needed)
2. Kind
3. Language
4. Template
5. Words (after the film is written)
6. Characters
7. Presenter (after the film is written)
8. Place
9. Style
10. Your pictures
11. Voices (after the film is written)
12. Music
13. Captions
14. Colour
15. Logo
16. Shape

## What a person chooses

| Name | Hindi | What it is | List in `catalogue.json` | Key in `change` | Older words, never on a screen |
| --- | --- | --- | --- | --- | --- |
| **Kind** | वीडियो का प्रकार | What the video is: a story, a quiz, the news, an advert | `kinds` |  | type, type of video, kind of film |
| **Language** | भाषा | The language that is spoken in the video | `spoken` | `language` |  |
| **Your story** | आपकी कहानी | Your own idea, story or script, in your own words |  |  | prompt, idea |
| **Template** | टेम्पलेट | A finished film whose words and parts you can change | `templates` |  |  |
| **Words** | शब्द | The names, lines and numbers that you fill into the template |  |  | fields, inputs |
| **Character** | किरदार | Who plays each role: a person, an animal or a thing | `characters` | `characters` | hero, who |
| **Presenter** | प्रस्तुतकर्ता | Who talks to the viewer: anybody of the cast, or your own character | `characters` | `host` | host, teller |
| **Place** | जगह | Where most of the film happens | `places` | `place` | world |
| **Style** | स्टाइल | How everything is drawn: cartoon, clay, paper, Madhubani | `styles` | `style` | look, art style, design |
| **Your pictures** | आपकी तस्वीरें | Your own photos, behind the people or beside them, in the shots where they fit |  | `pictures` | photos, images |
| **Voice** | आवाज़ | Who you hear, for the narrator and for each character | `voices` | `voices` | narrator |
| **Music** | संगीत | The music under the whole film | `music` | `music` | song |
| **Captions** | कैप्शन | The spoken words on the screen, in time with the voice | `captions` | `closed` | closed, closed captions, subtitles |
| **Colour** | रंग | The one strong colour of titles and marks, as #rrggbb |  | `accent` | accent |
| **Logo** | लोगो | Your own mark, small in a corner of every shot |  | `logo` | brand picture |
| **Shape** | आकार | Tall, wide or square, for the place where you post it | `shapes` | `format` | format |

## Other names

| Name | Hindi | What it is | List in `catalogue.json` | Key in `change` | Older words, never on a screen |
| --- | --- | --- | --- | --- | --- |
| **Big cast** | बड़ी टीम | 2,400 more people who can play any role | `cast` |  |  |
| **Series starter** | सीरीज़ की शुरुआत | A ready series for a new channel, with ten written episodes | `starters` |  |  |
| **Mood** | मूड | How the film feels | `moods` |  |  |
| **Audience** | दर्शक | Who the film is for | `audiences` |  |  |
| **Length** | लंबाई | How long the film is | `lengths` |  |  |
| **Prop** | चीज़ | A thing in the picture, such as a cup or a lamp | `props` |  | icon |
| **Sound** | ध्वनि | A short effect, such as a bell or thunder | `sounds` |  | effect sound |
| **Font** | फ़ॉन्ट | The letters of titles and captions | `fonts` |  |  |
| **Light** | रोशनी | The time of day and the weather of a place | `lights` |  |  |
| **Effect** | इफ़ेक्ट | Something that moves over the picture, such as rain | `effects` |  |  |
| **Layout** | लेआउट | How words and numbers are arranged on one screen | `layouts` |  |  |
| **Drawn scene** | बना हुआ दृश्य | A whole picture that draws itself, such as a map or a timeline | `scenes` |  |  |
| **Information** | जानकारी | A title, list, number or chart over the picture | `elements` |  |  |

## Only inside the library

| Name | Hindi | What it is | List in `catalogue.json` | Key in `change` | Older words, never on a screen |
| --- | --- | --- | --- | --- | --- |
| **Caption box** | कैप्शन बॉक्स | How a caption is drawn when nobody speaks. Offer captions instead | `captionBoxes` |  |  |
| **Engine** | इंजन | What draws a template. It decides which styles fit, and nobody has to choose it | `engines` |  | visual |

## Rules

- Use the label from this list on every screen, in the language of the screen. Do not write your own word for the same thing.
- One thing has one name. The words under "older" still work in code, but never show them.
- An id is lowercase words with hyphens, such as lost-star. It never changes, and it is never shown to a person. Voices keep the ids of the voice model.
- A label starts with a capital letter, has no full stop, and is at most 40 letters. It is there in English and Hindi, and no other part of the same list has it.
- The same template in another language has the same id with -hi or -en at the end.
- Only a template or a story is needed. Every other choice is already filled in, and a person may leave it.
