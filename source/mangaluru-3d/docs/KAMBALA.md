# The remembered Kadri Kambala

A part of the game, in `src/game/kambala/`. **Invented play**: nothing of it is in the dataset, and the real street is not changed.

**It comes only when somebody asks for it.** Whoever walks to the railing of Kadri Kambala Road sees a small round icon with two horns. A press, or the key K, and the picture swims and turns yellow, and the old ground lies there again, with a race of the Hagga class. After about a minute it fades. The street is as it was, and the icon is back.

Before the press there is nothing of it: nobody on the road, nothing drawn, nothing in the way, nothing to hear.

| | |
| --- | --- |
| **When** | On request, as often as one likes, on any day at any hour: walk to within 25 m of the railing and press the icon with the horns, or K. |
| **No icon** | in a vehicle, in a race or while one is chosen, while a film or a page lies over the city, and on phones |
| **Where** | Kadri Kambala Road beside the open ground. Test address: `?at=512.75_674.06_4.65_walk` |
| **Settings** | [`play-kadri-kambala.json`](../src/game/content/memories/play-kadri-kambala.json): the distance, timings, texts, recording |
| **Phones** | No: they load no file of it |
| **Check** | `node scripts/check-kambala.mjs` |

## How it goes

1. **The icon.** Until then only a distance is worked out. When somebody on foot is within 25 m of the railing, the icon appears and the code of the memory is fetched. It builds nothing yet.
2. **Away.** After the press everything is built in small steps, out of sight; the icon pulses. Whoever walks off or takes a vehicle meanwhile sees nothing of it.
3. **Comes** (2.8 s). The street blurs. Behind a bright picture the old ground takes the place of the field.
4. **Memory.** 23 s of waiting, about 12 s of racing, 19 s of cheering. People block the road on both sides and a narrow line at the railing stays free. Far off, more people stand on the other bank, behind the start and round the finish. The view follows the race unless the player looks round. As the pairs come in, men at the finish run aside, and each pair turns a little while it stops.
5. **Goes** (3.2 s). Field, light, weather and people of the town come back. Everything that was made for the memory is given back, and the icon appears again. A second press builds it anew.

Whoever leaves early, on foot or by the map, ends it at once; the street is given back in the same way.

**While it lasts one can only walk, run, jump and look.** Vehicles, races, the map and the settings are shut (`hold.js`), and their buttons fade out. They come back when the memory ends.

**Today's houses that did not stand there yet are away** (`later.js`), and come back with the present. Which ones: `later` in the settings, and below.

## The files

| File | What it holds |
| --- | --- |
| `when.js` | the distance, the press, and the end: what is there before anybody asks. Computers load it with `button.js` and `field.js`, phones do not |
| `button.js` | the icon and its key |
| `index.js` | the order of events, and `dispose()`, which gives everything back |
| `field.js` | where things are: `u` metres north of the finish, `v` metres west of the railing |
| `ground.js` `matting.js` `water.js` `hole.js` | banks, fences of matting, water, and the opening in today's ground |
| `buffalo.js` `team.js` `race.js` | the animals, a pair with yoke and runner, how fast they run |
| `folk.js` | the crowd, helpers, drummers, flag, microphone |
| `throng.js` | the people far off, drawn as a few shapes |
| `later.js` | puts away the houses that were built later |
| `hold.js` | what one cannot do while the memory lasts |
| `splash.js` `flash.js` | the water thrown up, the look of the memory |
| `noise.js` `noise.worker.js` `sound.js` | the sounds, worked out from numbers |

## What it was drawn after

Films, only looked at. No picture, sound or texture was taken from them.

- **The old ground:** YouTube `aHmNRfvmPgs` (2008), `xg4a1P1BD4A`, `dIyn6wDUQeQ` (about 2010), `rWXGFHd_Uw4`, `Gl515U5Xu9Q` (2011), `-W2gP41xmCY` (2007), `qjvdxw12nLg`.
- **Animals, harness, runners, spray:** YouTube `qr58RwhmR_U`, `5QZMlO8SYkI` (Puttur 2025), `YMmiD8DbCl8` (Siddakatte 2025).

- **Which houses stood there:** Google Earth, historical imagery of 16 and 27 January 2012 and 11 October 2012.

All looked at in December 2026.

### The houses that are put away

The films are from about 2010, the first clear picture from above is of January 2012. What is missing there was not there in 2010 either.

| In the pictures of 2012 | Houses |
| --- | --- |
| bare earth, a cleared plot or foundations | `kkflatse` `kkmodern1` `kkmodern2` `kkorange` `pintower`, and the curved block south of the ground |
| trees or palms, or a small old house | `kkbeige` `pinround` `pincorner` `pinyellows` `pinfruit` `pinframes` `pinflatsn` `gfrtower` `gfnfar` `gfnterrace` `lcptower` `jetower` `lcmtower` `lcmwing` |
| not seen there; being built today, or belongs to one of the above | `kkcranewest` `kkgreennet` `kkguard` `kkcabin` |

The flats `kkflatsw` stand on the old ground itself and go with today's field. Cables to all these houses go too; the poles and the lines between them stay.

Looked up and kept, because a building stood there in January 2012: `lcbtower` `gfrhigh`.

**Not certain:** trees hide the spots of `kkwhite` `kkcorner` `pinhut3` `pincreamn`, so these stay. The two towers beside Kadri Park, `kpetowerone` and `kpetowertwo`, over a kilometre away, stay too: no sharp picture of their spot could be loaded.

**By eye, not measured:** the size of the ground, the length of the track, the depth of the water, the heights of the banks.
**Made up:** the people, the colours of the pairs, the wording of the banners, the houses and some trees behind, who wins. The Kannada on the banners has not been read by a speaker.
**Left out on purpose:** the runner holds up a stick, and it never touches an animal.

## The voice

The loudspeaker has a voice without words. It waits for a real recording:

- **Who:** somebody who speaks for the recording and agrees that it goes out under the [MIT licence](../../../LICENSE). Not a piece from YouTube, television or a real event.
- **Language:** Tulu, or Tulu and Kannada, as at a Kambala. Please have it checked by a second speaker.
- **Length:** 60 to 65 seconds in one piece. It is started when the memory opens.

| Second | What is going on | What to say |
| --- | --- | --- |
| 0 to 18 | the pairs are held at the start | a welcome, the Hagga class, two pairs are ready |
| 18 to 23 | the flag goes up | the call to get ready |
| 23 to 35 | they run | fast and loud, without a break |
| 35 to 55 | the crowd cheers | that was a fine race; thanks to both pairs |

- **Do not name a winner:** chance decides it. No names of real people, owners, villages or firms.
- **Sound:** one voice, close to the microphone, in a quiet room, without music. The echo of the loudspeaker is added by the code.
- **File:** mono, `.mp3` or `.m4a`, below 0.6 MB, put into `src/game/kambala/`. Its name goes into `voice` in the settings.
