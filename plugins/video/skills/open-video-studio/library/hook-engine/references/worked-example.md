# One idea, on every level

The user says: "I want a series about a repair shop in a hill town." The series is invented for this page. Its list is in [../examples/repair-shop.json](../examples/repair-shop.json).

## From the top

**Universe.** First thought: "A quiet town with friendly people." That is a place and not a question. What rule does everybody follow, and nobody explains? *No clock in this town shows the same time.* Question: why did all the clocks part? Answer, decided now: the town stopped them on the night of the flood, each family at the minute when it lost something.

**Channel.** "Repair stories" would fit a hundred channels. What does the viewer get every time, with a doubt in it? *Every evening somebody brings a broken thing, and lies about how it broke.* After two films, a viewer waits for the lie.

**Series.** Which fact would change what episode 1 meant? *One parcel on the top shelf has no name.* It can stand in the picture from the first film on, and nobody speaks about it. Answer: Meera's own mother left it, for her.

**Character.** Meera repairs every clock in town. Her own watch has stopped. She never explains it. We only see her hand cover it when somebody asks for the time. It feeds the question of the series.

## One film

**Episode 1.** The strangest true second is not that a man brings a radio. It is that the cable was cut. *"He says the radio fell. It was cut with a knife."* Question: who cut it? The guess is a thief. The answer: he did, so that his father would stop hearing the news of the war.

| Scene | It answers | The question at its end | Shot |
| --- | --- | --- | --- |
| He puts the radio down. "It fell." | | Why is the cable cut so cleanly? | `part-only`: only the cut end of the cable |
| Meera says nothing, and asks who listens to it | It was no accident | Why does he look at the door? | `look-away` |
| The old father stands outside | He is afraid that his father hears them | What must the father not hear? | `sound-first`: a stick on the stairs |
| The son tells her about the news | He cut it himself | Will she tell the father? | `stay`: one second too long on her face |
| She gives the father the radio. It plays only songs | The first line | | `plain` |

In the last seconds the radio says Meera's name. That is the question that episode 2 answers. The parcel stood behind her all the time.

## The check

`node scripts/hooks.mjs carry examples/repair-shop.json 2` says what episode 2 has to do:

- Answer: who is speaking to Meera on the radio?
- Keep open: the clocks, the parcel, the watch. Touch one of them.
- Pay a little: a new lie about a broken thing.

The first draft of the list had "What happens next?" as the question of episode 1, and no answer for the parcel. `check` found both.
