# Sources

Checked in December 2026.

## What this study is based on

| Source | Used for | Licence |
|---|---|---|
| Valmiki Ramayana, Sanskrit | the final word when two sources differ | an ancient text, in the public domain |
| Manmatha Nath Dutt, *The Ramayana, translated into English prose*, Calcutta, 1891–94 | the facts in all seven books | public domain: the translator died in 1912 |
| Ralph T. H. Griffith, *The Ramayan of Valmiki*, 1870–74 (books 1 to 6) | a second old translation that you can read and quote | public domain: the translator died in 1906 |

Where to read them:

- Dutt at Project Gutenberg: [volume 1](https://www.gutenberg.org/ebooks/57265), [volume 3](https://www.gutenberg.org/ebooks/60188), [volume 4, with Book 7](https://www.gutenberg.org/ebooks/62496)
- Griffith at Project Gutenberg: [The Ramayan of Valmiki](https://www.gutenberg.org/ebooks/24869)
- Dutt beside the Sanskrit, as a data set: [rahular/itihasa](https://huggingface.co/datasets/rahular/itihasa) on Hugging Face, Apache 2.0. We used it to find the verses.
- Sanskrit with verse numbers: [snskrt/Ramayan](https://huggingface.co/datasets/snskrt/Ramayan) on Hugging Face. We used it only to check numbers and single words. Nothing is copied from it.

Everything in this folder is retold in our own words. Dutt and Griffith may be quoted, but their English is old and hard to follow, and it has mistakes. Quote a modern translation only if you have permission: most are protected by copyright.

## How verses are numbered

`5.38.69` means Book 5, chapter (sarga) 38, verse 69.

| Book | Name | Chapters |
|---|---|---|
| 1 | Bala Kanda | 77 |
| 2 | Ayodhya Kanda | 119 |
| 3 | Aranya Kanda | 75 |
| 4 | Kishkindha Kanda | 67 |
| 5 | Sundara Kanda | 68 |
| 6 | Yuddha Kanda | 131 |
| 7 | Uttara Kanda | 111 |

The numbers follow the common southern text. **Other editions count differently.** In Book 6 many editions have 128 chapters, so a chapter there can be up to three lower than here, and verses shift by a few. The critical edition, made in Baroda, leaves out many verses and is shorter. When you give a reference on screen, name the book and the chapter, and check them in the edition that you link to.

## Other tellings that are named here

| Telling | Used for |
|---|---|
| Tulsidas, *Ramcharitmanas*, 16th century | Ravana's sword and the one month, around dohas 9 and 10 of Sundarkand ([text](https://www.radhakrishnatemple.net/blog/ramcharitmanas-sundarkand-path-lyrics-and-meaning)) |
| An essay on [well-known episodes that are not in Valmiki](https://dharmadispatch.in/f659c439-a13d-4498-8bd0-db6454a2db85) | a check of the table in `respect.md` |

The essay also says that Hanuman's fight with the guardian of Lanka is not in Valmiki. It is in the common text (5.3), so it is used here.

## How sure we are

- Every reference in this folder was checked by a script: the chapter or verse exists in the numbered text.
- The verses of the main scenes were read in the old translation, and in the Sanskrit where the translation had a gap.
- References that name only a chapter were not all read verse by verse. Read the chapter before you build a film on one.
- "Not in this text" means that we did not find it in the text and translation above. Some manuscripts have more verses.
- Looks, voices, colours, light and all spoken lines are ours, unless a verse is given.

If you find a mistake, please open an issue with the verse.
