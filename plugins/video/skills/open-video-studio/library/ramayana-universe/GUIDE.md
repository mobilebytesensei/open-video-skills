---
name: ramayana-universe
description: Makes cinematic films from the Ramayana with real-looking 3D people who act, talk, think and touch, in Hindi, English or another language. Holds over 150 people, all main animals, two armies, 32 places, the whole story with verse numbers, ready films and rules of respect. Use for a Ramayana reel, a scene with Rama, Sita, Hanuman or Ravana, a bhakti or mythology series, or a directed film of 15 to 30 minutes.
license: MIT
metadata:
  author: mobilebytesensei
---

# Ramayana Universe

A world for films, built from one study of the whole Valmiki Ramayana. The people keep the same face in every episode. `../cinema-studio` films them.

**Read `references/respect.md` before you write or draw anything.** For very many people this is a holy text, not a fantasy.

## What is here

| File | What it holds |
| --- | --- |
| `references/story.md` | The whole story in episodes, with verse numbers |
| `references/scenes.md` | The strongest scenes: what happens, what everyone feels, how to film them, and a first season |
| `references/characters.json` | Every person: who they are, what the text says of their looks, what we made up, body, clothes, jewels |
| `references/places.json` | Every place and what it looks like in the text |
| `references/respect.md` | Rules, scenes that need care, and well-loved parts that are not in Valmiki |
| `references/sources.md` | Texts, how verses are numbered, how sure we are |
| `cast.js` | The people as 3D figures, and the animals |
| `more.js` | 85 smaller parts, from Narada to Sulochana, and 17 people for crowds |
| `places.js` | The 32 places, each at any time of day |
| `films/` | Ready films, and `screenplay.js`, which joins a screenplay with this world |

## Ready films

| Film | Length | About |
| --- | --- | --- |
| `films/finding-sita.js` | 2.5 minutes | Hanuman finds Sita in the garden of Ravana. Every shot is set by hand: the example of how good it can be |
| `films/the-sandals-hi.txt` | 2.5 minutes | Bharata begs Rama to come home, and goes back with his sandals |
| `films/the-promise-hi.txt` | 15 minutes | Kaikeyi's two wishes, and what a promise does to a family |

Draw them as `../cinema-studio/GUIDE.md` says, for example:

```bash
node ../cinema-studio/render.mjs sheet films/the-sandals-hi.txt --out sheet.jpg
node check.mjs     # checks every person, place and screenplay in a second, without drawing
```

## Make your own

1. **Choose the scene** in `references/scenes.md`. For a reel, take one turn of one feeling, not a summary. For 15 to 30 minutes, take one person's question and follow it through 25 to 35 scenes.
2. **Read the scene in `references/story.md`,** and look up the verses. Write each fact with its number as a `//` comment, and mark what you made up with `ours`.
3. **Say which telling it is.** This study follows Valmiki. Many people know Tulsidas better; the table in `respect.md` shows where they differ.
4. **Open with a hook** from `../hook-engine/GUIDE.md`, and take the rules for acting, camera, light and cuts from `../film-craft/GUIDE.md`. Here the best ones are an object and a silence: an empty throne, a ring, a chariot that comes back alone.
5. **Write the screenplay.** Short lines. Nobody explains what the picture shows. Let people think (`thinks`), and give the silence its seconds.
6. **Voices.** Rama is low, warm and never in a hurry. Sita is clear, and stronger when she is quieter. Hanuman is full of breath and joy, and small in front of Sita. Ravana is slow and sure of himself, a scholar. Lakshmana is quick. Dasharatha breaks. A different person has a different voice, not another pitch.
7. **Sheet, check, draw, mix, captions,** as in the Cinema Studio.

## Names in a screenplay

Use the id of a person, and add a form after a line: `rama-forest`, `sita-ashoka`.

| Group | People, and their forms |
| --- | --- |
| Ayodhya | rama (forest, battle), sita (forest, ashoka, mother), lakshmana (forest), bharata (nandigrama), shatrughna, dasharatha, kausalya, kaikeyi (anger_room), sumitra, urmila, manthara, sumantra, kusha, lava |
| Sages | vasishtha, vishvamitra, valmiki, agastya, bharadvaja, anasuya, ahalya, parashurama, rishyashringa |
| Mithila | janaka |
| Forest | guha, shabari, viradha |
| Kishkindha | hanuman (small, giant, monk), sugriva, vali, tara, angada, jambavan, nala, nila |
| Gods | garuda, samudra, agni, bhumi |
| Lanka | ravana (monk, ten_heads), kumbhakarna, vibhishana, indrajit, mandodari, surpanakha, maricha (deer), tataka, khara, dushana, trijata, lankini, akshayakumara, atikaya |

**Smaller parts:** mandavi, shrutakirti, sunayana, kushadhvaja, shatananda, yudhajit, romapada, shanta, jabali, vamadeva, siddhartha, kevat, gautama, atri, sutikshna, sharabhanga, matanga, narada, durvasa, kapila, young-pupil, svayamprabha, bhagiratha, trishanku, ruma, anjana, kesari, sushena, mainda, dvivida, gavaksha, gaja, sharabha, gandhamadana, shatabali, vinata, panasa, dadhimukha, tara-the-general, sulochana, sarama, anala, dhanyamalini, kaikasi, vinata-guard, ekajata, prahasta, trishiras, narantaka, devantaka, kumbha, nikumbha, dhumraksha, vajradamshtra, akampana, mahodara, mahaparshva, virupaksha, makaraksha, subahu, shuka, sarana, shardula, avindhya, malyavan, lavanasura, vishravas, pulastya, surasa, simhika, mainaka, brahma, vishnu, shiva, lakshmi, indra, vayu, varuna, kubera, surya, yama, kala, ganga, matali, vedavati.
**For crowds:** villager, old-villager, mother, village-girl, palace-maid, minister, guard, soldier, boatman, young-hermit, hermit, blind-father, blind-mother, demon-guard, demon-woman, vanara, bear-soldier.
**Animals and beings:** jatayu, sampati, kabandha, garuda, golden-deer, deer, stag, horse, chariot-horse, sacred-horse, elephant, royal-elephant, airavata.
**Things:** diya, campfire, fire-altar, throne, ferry-boat, war-chariot, rama-sandals, waterpot, vanara-army and rakshasa-army (with stand, march, run, cheer, fight, carry or sit).

**Places:** ayodhya, ayodhya-palace, kaikeyi-chamber, sarayu, tamasa, mithila, gautama-hermitage, siddhashrama, shringaverapura, prayaga, chitrakuta, dandaka, panchavati, janasthana-sky, pampa, rishyamuka, kishkindha, prasravana, svayamprabha-cave, mahendra, southern-ocean, setu, lanka, ravana-hall, ashoka-garden, suvela, lanka-battlefield, nikumbhila, medicine-mountain, nandigrama, pushpaka, naimisha.

## Before you publish

Go through the last list in `references/respect.md`. Write in the description which telling the film follows, and that it was made with a computer.
