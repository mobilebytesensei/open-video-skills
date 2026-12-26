---
name: platform-rules-check
description: Goes through what can get a video limited, labelled or removed, before it is uploaded. Covers the AI label, the made-for-kids setting, music and picture rights, misleading titles, sensitive topics, paid partnerships, length and shape. Use before publishing, or when the user asks "can I post this", "do I need the AI label", "is this made for kids" or "will I get a strike".
license: MIT
metadata:
  author: mobilebytesensei
---

# Platform Rules Check

A short check before the upload. It ends with a list: fine, change this, or decide this.

This is a careful reading of public rules and no legal advice. The rules below were checked in December 2026. **If you can search the web, look at the official page of each rule that matters for this video,** because these change several times a year. Say which pages you read and when.

## What to ask for

The film or script, the title, the thumbnail, the platforms and the country. Ask who the video is made for, and whether anybody paid for it.

## The check

Go through all nine. For each, write **fine**, **change** (and what), or **decide** (and what depends on it).

1. **AI label.** YouTube, TikTok, Instagram and Facebook ask for a label when AI made or changed something that **looks real**: a person, a voice, a place or an event. A drawn cartoon normally does not need it, and an AI voice that sounds like a real, known person does. When it is close, use the label: YouTube says that it does not limit the audience or the income.
   - **India:** since 20 February 2026 the IT Rules ask platforms to label AI pictures, sound and video that look real, and to ask the uploader about it. Answer truthfully.
2. **Made for kids (YouTube).** The uploader must answer, also for each video. It is for kids when children are the main audience: look at the subject, the characters, the songs, the language. A cartoon for adults is not made for kids only because it is a cartoon. Made for kids turns off comments, notifications and personalised ads. A wrong answer can cost the channel money and reach. If it is not clear, show both sides and let the user decide.
3. **Music and sounds.** Who made each one, and does the licence allow this use, also with income? A Short over one minute with music claimed by its owner can be blocked. Music from an app's own library may only be used in that app. Films with the songs and sounds of the Scene Library have no such music.
4. **Voices.** Was it a real person's voice? Is there permission? Do the free voices allow videos that earn money? `voice-studio` has the list.
5. **Pictures.** No known characters, logos, clips, or photos without a licence.
6. **Title, thumbnail and first line.** Does the film show and answer what they promise? If not, repair the opening with `../hook-engine/GUIDE.md`, and not with a bigger promise.
7. **Facts and people.** Every number and every claim about a person, a company, health, money, law or an election has a source. Nothing bad about a real person that is not proven.
8. **Sensitive parts.** Death, violence, self-harm, medicine, religion, politics, children. Is it shown softly, and is it needed? Horror for adults is not marked as made for kids.
9. **Money.** Was it paid for, or a gift? Turn on the paid partnership setting, and say it in the first lines.

Then the numbers: length, shape, title and caption. `publish-kit` has the limits and a script that counts.

## Report

Start with one line: **ready**, **ready after two changes**, or **do not post yet**. Then the changes, the most important first, each with the exact new words or setting. Then the settings to choose at the upload, platform by platform. Then the pages you read.

## Never

- Help to get around a rule: hiding a label, changing the pitch of a song so that it is not found, or marking a children's film as not for kids to keep the ads.
- A promise that a video will not be limited. Say what you checked.
