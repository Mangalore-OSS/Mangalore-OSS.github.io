# The insides of the other cars

Written on 24 December 2026.

Until now every taken sedan, SUV or people carrier turned into the red hatchback. Now six cars have an inside of their own and drive as themselves: `sedan`, `tall` (small and high), `suv`, `bigsuv`, `mpv` (people carrier, three rows) and `van`. The hatchback keeps its inside, and "Drive a car" in the menu and the race "by car" are still the hatchback.

## Files

| File | What is in it |
| --- | --- |
| `src/vehicle/carcabin.js` | One builder for all six. `SPEC`: measures, colours, cloth and seats of each car. `DASH`: its dashboard. |
| `src/vehicle/carinsides.js` | `CAR_INSIDES`, name to a promise of the building function, the same form as `INSIDES` in `insides.js`. |
| `src/game/content/vehicles.json` | How each of the six drives, and how high the driver's eyes are (`eye_height_m`, read by `carcabin.js`). |
| `schemas/game-vehicles.schema.json` | The same six names, and `eye_height_m`. |

## How it works

- The menu, the keys, the sounds and the race know only `car`. So `play.kind` stays `'car'` in all of these, and `play.me.type` says which one it is. That is why the interface needed no change.
- The inside comes the way that of the lorry does (`furnish` in `play.js`): the plain car of the street first, then the one with an inside as soon as its file is there. Nothing is loaded at the start. `carcabin.js` is fetched when somebody stands beside such a car, so that it is usually there when they get in, and only the one inside is built. If the file does not come, the car is driven seen from behind.
- Phones build the inside too, but keep only one of the six. The car you left becomes a plain parked car in its own paint, and its inside is thrown away. (The lorry and the two-wheelers have no inside on phones.)
- A taken car keeps its paint, also after getting out and in again. Before this, a car you had left was red when you got back in (`play.coat` was read after the vehicle was already gone). The two parked vans also keep their stripe and their window film.

## Measured

- Length, width, wheelbase, roof, windows, pillars and wheels of each inside come from the drawing in `src/vehicle/cars.js`. The inside is built from those lines, so it fits its shell.
- `scripts/check-handling.mjs` drives all six along the race by keys and up a hill of 11 in 100.

| | 0 to 30 km/h | Flat out in town | Up 11 in 100 | Stops from 36 km/h | Hardest bend |
| --- | --- | --- | --- | --- | --- |
| hatchback | 2.8 s | 61 km/h | 59 km/h | 6.8 m | 5.6 m/s2 |
| sedan | 2.7 s | 61 km/h | 59 km/h | 6.7 m | 5.7 m/s2 |
| tall | 2.9 s | 61 km/h | 58 km/h | 7.0 m | 4.9 m/s2 |
| suv | 2.7 s | 61 km/h | 59 km/h | 6.9 m | 5.2 m/s2 |
| bigsuv | 2.6 s | 61 km/h | 59 km/h | 6.8 m | 5.1 m/s2 |
| mpv | 2.8 s | 61 km/h | 59 km/h | 7.1 m | 4.8 m/s2 |
| van | 3.9 s | 55 km/h | 52 km/h | 8.0 m | 4.1 m/s2 |

The five newer cars feel much alike in a straight line, because in town all of them are held to 17 m/s. They differ in bends, in how fast the wheel comes round, in turning room and in where you sit. The van is clearly slower and heavier to steer.

## Looked up

Read on 24 December 2026 on listing pages, not on the makers' own data sheets, except where noted. Each class follows one common car of that size. The cars in the game carry no name or badge.

| Type | Empty weight | Engine | Turning radius | Pages |
| --- | --- | --- | --- | --- |
| sedan | 920 to 960 kg | about 60 kW | 4.8 m | [Autocar India](https://www.autocarindia.com/cars/maruti-suzuki/dzire/specifications), [CarDekho](https://cardekho.com/maruti/dzire/specs) |
| tall | 830 to 855 kg | about 50 kW | 4.7 m | [CarDekho](https://cardekho.com/maruti/wagon-r/specs), [Bajaj Finserv](https://www.bajajfinserv.in/maruti-suzuki-wagon-r-specifications) |
| suv | 1110 to 1210 kg | about 75 kW | 5.2 m | [CarDekho](https://cardekho.com/maruti/brezza/specs), [ZigWheels](https://www.zigwheels.com/maruti-suzuki-cars/brezza/specifications) |
| bigsuv | 1282 kg (automatic) | about 85 kW | 5.3 m | [Autocar India](https://www.autocarindia.com/cars/hyundai/creta/specifications), [CarDekho](https://cardekho.com/hyundai/creta/specs) |
| mpv | 1150 to 1225 kg | about 76 kW | 5.2 m | [CarDekho](https://www.cardekho.com/maruti/ertiga), [Maruti Suzuki](https://www.marutisuzuki.com/corporate/technology/automatic/ertiga) |
| van | 785 kg (older pages 735 to 755) | 24 to 28 kW | 4.1 m | [CarDekho](https://cardekho.com/maruti/maruti-omni-specifications.htm), [domain-b](https://www.domain-b.com/automotive/models/maruti/maruti_omni.htm) |

From these: `mass_kg` is the empty weight and two people. `power_w` is about 85 in 100 of the engine, less for the automatic. `steering_lock_rad` is worked out from the turning radius and the wheelbase, for the outer front wheel.

## Estimated

- Everything inside: dashboards, dials, wheels, seats, cloth, and what lies about. They follow how such cars are usually laid out in India. No picture of a real car was traced and none is named.
- The height of the eyes (1.23 to 1.39 m), from the seat height, the roof and a person of middle size.
- How fast each gear goes, how long a change takes, air, grip, braking, pull in bends, how fast the wheel comes round, where the camera stands, and how high each engine sounds.

## What was looked at

Every inside was looked at in at least three rounds: in `garage.html` by day, at night, in rain, to both sides, to the back and from the back seat, and then in the town itself, driven on the open street, by day at 10, at night at 21 and in rain at 16, and from behind (view C).

What these rounds changed, the last ones in the town:

- Posts, roof lining and the van's white dash glowed at night. The light of the street picture knows nothing of the roof, so it is now taken down at night.
- The van's bare metal did not follow the paint of the car. It does now, and the orange stripe of the outside no longer shows through on the inside.
- The van's sun visors were half sunk into the roof and looked like a tear. They hang lower and have a colour of their own.
- All clocks stood at 8:20. They now show the hour of the town.
- The lining sat 4 mm under the sheet metal; now 16 mm.
- In rain the dash shone as if wet, because the rain of the street does not know of the roof either. The six cars are dry inside now. In the hatchback it is as before.

Flicker was measured on a standing car, eight pictures one after another, the lower part of the view. Points that change strongly (more than 40 of 255): hatchback 0.04 in 100, sedan 0.04, van 0.07, suv 0.08. The other three were only looked at.

All six were taken from parked places or from the traffic, driven, left and taken again with the same paint. In the last run the mpv and the van were taken only from parked places, because none came by in the traffic. With `?detail=phone`, nothing of the new files but the small list `carinsides.js` is loaded at the start, and only one inside exists at a time.

One inside is 90,000 to 107,000 triangles, 5 to 6 MB of shape and 21 to 26 MB of pictures (hatchback: 76,000 and 55 MB). It took 150 to 200 ms to build on a machine without a graphics card, which says little about a real computer or phone.

## Still wrong, or not known

- Not tried on a real phone or a real computer. How smoothly it runs there is not known.
- `scripts/check-home.mjs` has the six in its list now, but was not run as a whole. Only its part with the traffic was tried by hand.
- In the usual view only the upper part of the wheel and little of the hands can be seen. Look down to see the dials whole.
- While the car moves, small print on the dash doubles slightly. This comes from the smoothing of the whole picture, and the hatchback has it too.
- When the page is loaded again you sit in the hatchback, whichever car you had.
- "Drive a car" in the menu does nothing while you sit in one of the six, because for the menu that is a car already.
- The windscreen posts are darker at night than those of the hatchback.
- The word on the airbag cover is too small to read, and the round sticker on the windscreen is seen almost from its edge.
- The hatchback turns in a somewhat wider circle than a real car of its size. It was left as it is.
