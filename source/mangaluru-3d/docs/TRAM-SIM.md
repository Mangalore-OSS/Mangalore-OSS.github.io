# What if the imagined tram line were there?

**A what-if model, no forecast.** The line is imagined (`docs/TRAM-LINE.md`). No traffic count, no survey of drivers or passengers from Mangaluru went into it, because none was open to us. Almost every number about people is assumed. So each number has a low and a high end, the model was run with 240 random mixes of them, and every result is a middle with the range of 80 out of 100 runs in brackets.

## In short
<!-- made: main -->
- Beside two tracks the road lets through 58 % (56 % to 58 %) of the vehicles it lets through today.
- For those who still drive to be as fast as today, 56 % (51 % to 67 %) of the cars, two-wheelers and rickshaws would have to leave this road.
- In the model 9 % (4 % to 17 %) would, because their people take the tram. That was enough in 0 of 240 draws.
- People: today's road carries 5410 (4610 to 6280) an hour and direction at its narrowest place. Beside the tram the road carries 3810 (3180 to 4490), and 2740 (2370 to 3100) fit into eight trams. Together that is 1.23 (1.12 to 1.33) times as many as today, if the trams are full.
- A tram every 5 (4.5 to 5.5) minutes, 16.9 (15.3 to 18.7) minutes from end to end.
<!-- end: main -->
- When some drivers cut into the tram's lane in the rush hour, they win and those who keep to the rule lose. When all do it, everybody is slower than if nobody had, the tram too ([below](#drivers-who-cut-into-the-tram-lane)).

The number of vehicles that must leave is large mainly because a street of two lanes each way becomes one lane each way, and at the big junctions that one lane is also the tram's.

![Where the road would choke](tram-sim-map.svg)

## Drivers who cut into the tram lane
Most drivers would keep to their lane. Some would not, now and then: the lane crawls, the track beside it is empty, so they pull over onto it and pass the queue. Then a tram comes up behind, or the track ends in a junction, and they want back. In a jam there is no gap, so they stand on the track until somebody lets them in, and the tram stands behind them.

Here every vehicle and every tram drives by itself. A driver who does not mind the rule still looks first: no tram close behind, no platform beside, free track ahead. "Ready to cut in" is the share of such drivers. How often they do it comes out of the traffic.

![When drivers cut into the tram lane](tram-lane.svg)

**Rush hour** (more vehicles than the road can take), minutes from end to end:
<!-- made: lane-rush -->
| Drivers ready to cut in | Tram | Drivers who keep to their lane | Drivers who cut in | Times an hour a tram is held up by them | Longest hold-up, minutes |
|---|---|---|---|---|---|
| 0 % | 13.9 (13.0 to 17.0) | 19 (17 to 23) | - | 0 (0 to 0) | - |
| 10 % | 14.4 (13.2 to 17.2) | 20 (17 to 26) | 13 (11 to 17) | 7 (5 to 12) | 5.2 (2.5 to 10.6) |
| 20 % | 14.5 (13.2 to 17.1) | 22 (18 to 29) | 13 (11 to 17) | 12 (7 to 17) | 5.6 (2.6 to 12.3) |
| 40 % | 14.6 (13.4 to 19.1) | 25 (19 to 39) | 14 (12 to 20) | 14 (12 to 24) | 8.3 (2.9 to 12.6) |
| 70 % | 17.5 (14.8 to 23.4) | 24 (18 to 35) | 20 (16 to 29) | 16 (11 to 24) | 13.3 (9.5 to 20.5) |
| 100 % | 17.9 (15.0 to 23.6) | - | 21 (16 to 30) | 17 (10 to 23) | 14.5 (9.3 to 21.2) |
<!-- end: lane-rush -->

**Busy** (just full):
<!-- made: lane-busy -->
| Drivers ready to cut in | Tram | Drivers who keep to their lane | Drivers who cut in | Times an hour a tram is held up by them | Longest hold-up, minutes |
|---|---|---|---|---|---|
| 0 % | 13.2 (12.1 to 14.5) | 14 (10 to 20) | - | 0 (0 to 0) | - |
| 10 % | 13.1 (12.2 to 14.6) | 13 (10 to 20) | 11 (9 to 13) | 3 (1 to 6) | 2.7 (0.3 to 4.2) |
| 20 % | 13.2 (12.1 to 14.7) | 12 (10 to 20) | 11 (9 to 13) | 4 (1 to 9) | 2.8 (0.5 to 4.1) |
| 40 % | 13.3 (12.2 to 15.2) | 13 (9 to 22) | 11 (9 to 14) | 6 (3 to 15) | 3.2 (0.7 to 5.5) |
| 70 % | 13.2 (12.1 to 16.6) | 12 (9 to 22) | 11 (9 to 18) | 6 (3 to 14) | 3.0 (0.7 to 11.2) |
| 100 % | 13.4 (11.9 to 16.5) | - | 11 (9 to 19) | 7 (4 to 15) | 3.9 (0.7 to 11.4) |
<!-- end: lane-busy -->

**Calm**:
<!-- made: lane-calm -->
| Drivers ready to cut in | Tram | Drivers who keep to their lane | Drivers who cut in | Times an hour a tram is held up by them | Longest hold-up, minutes |
|---|---|---|---|---|---|
| 0 % | 12.2 (11.6 to 12.9) | 9 (9 to 11) | - | 0 (0 to 0) | - |
| 10 % | 12.2 (11.6 to 13.0) | 9 (9 to 10) | 9 (8 to 9) | 1 (0 to 2) | 0.4 (0.0 to 1.0) |
| 20 % | 12.2 (11.6 to 12.9) | 9 (9 to 10) | 9 (8 to 9) | 2 (1 to 3) | 0.7 (0.2 to 0.9) |
| 40 % | 12.1 (11.5 to 13.0) | 9 (9 to 10) | 9 (8 to 9) | 3 (1 to 4) | 0.9 (0.5 to 1.1) |
| 70 % | 12.2 (11.7 to 12.9) | 9 (9 to 10) | 9 (8 to 9) | 3 (2 to 5) | 0.8 (0.7 to 1.1) |
| 100 % | 12.2 (11.6 to 13.0) | - | 9 (8 to 9) | 4 (2 to 5) | 0.9 (0.6 to 1.1) |
<!-- end: lane-calm -->

**Rush hour with a kerb** beside the track that can only be crossed at the mouths of side streets:
<!-- made: lane-kerb -->
| Drivers ready to cut in | Tram | Drivers who keep to their lane | Drivers who cut in | Times an hour a tram is held up by them | Longest hold-up, minutes |
|---|---|---|---|---|---|
| 0 % | 14.0 (13.1 to 17.1) | 19 (17 to 24) | - | 0 (0 to 0) | - |
| 10 % | 14.4 (13.4 to 17.0) | 21 (19 to 24) | 20 (17 to 25) | 9 (6 to 12) | 8.5 (3.4 to 17.6) |
| 20 % | 14.5 (13.6 to 16.9) | 22 (20 to 25) | 20 (16 to 23) | 13 (9 to 17) | 5.4 (2.9 to 14.4) |
| 40 % | 15.9 (14.2 to 19.2) | 26 (20 to 30) | 22 (17 to 28) | 17 (13 to 20) | 10.6 (6.1 to 21.0) |
| 70 % | 18.2 (15.0 to 21.6) | 26 (19 to 31) | 24 (18 to 29) | 16 (13 to 20) | 11.4 (7.5 to 18.0) |
| 100 % | 18.5 (15.5 to 21.4) | - | 24 (18 to 29) | 16 (14 to 22) | 11.9 (8.2 to 19.3) |
<!-- end: lane-kerb -->

What this shows, in the middle of the draws (the ranges are wide and overlap):
- **Calm roads:** it makes no difference. There is no queue worth passing.
- **Busy roads:** the empty track swallows a little of the queue, and the tram hardly notices.
- **Rush hour:** the first few win and the others pay. With 10 to 20 % ready to cut in, they need 13 minutes where 19 were normal. Those who keep to the rule go from 19 to 25 minutes as more join in.
- **When everybody does it, nobody wins:** cars need 21 minutes instead of 19, the tram 18 instead of 14, and a tram can stand behind one knot of cars for a quarter of an hour.
- **A kerb with gaps at the side streets did not help here.** Fewer get in, but whoever is in cannot get out again. Guarding the gaps, or fines, were not tried.

In the 3D city the same kind of driver is on the road when this line is switched on: about three in ten of the cars, rickshaws and two-wheelers are ready to cut in. That share is assumed too. It is only there to be looked at: they pull out of a queue, pass some vehicles and go back in, and a tram waits if one stands on its track. In short test runs of a minute no tram had to; the long jams above come from the model.

What the drivers are like is assumed; nobody has counted it here:
<!-- made: lane-seeds -->
| Name | Value | From | To | What |
|---|---|---|---|---|
| `patience` | 20 | 8 | 45 | Seconds in a crawling lane before a driver who does not mind the rule cuts in, on average |
| `sight` | 60 | 35 | 100 | Metres to a tram behind at which a driver no longer dares to cut in, and wants back out |
| `courtesy` | 0.12 | 0.04 | 0.3 | Chance each second that somebody in the lane leaves a gap for a driver who wants back in |
| `turn` | 0.35 | 0.2 | 0.5 | Share of the vehicles that turn off at each big junction; as many come in there |
<!-- end: lane-seeds -->

Left out: horns, police, cameras, fines, crashes, and vehicles that come the wrong way. Minutes for cars are worked out from their mean speed. Trams that had not arrived when the hour was over are missing from the tram column, so in the worst rows the real wait would be longer.

Made by `node scripts/tram-lane.mjs --write` (`src/improve/sim.lane.js`); all numbers in `src/data/tram-lane.json`.

## The same question as an average
A second, simpler model treats the traffic as a flow. All tables from here on come from it.

Minutes a tram takes from end to end, with 30 of 100 vehicles gone.
<!-- made: rules -->
| Drivers who keep off the track | Dry | Usual monsoon day | Heavy rain |
|---|---|---|---|
| 100 % | 14.6 (13.6 to 15.3) | 14.6 (13.7 to 15.4) | 17.2 (16.3 to 18.2) |
| 80 % | 15.5 (14.5 to 16.7) | 15.7 (14.7 to 16.7) | 18.4 (17.2 to 19.4) |
| 60 % | 16.6 (15.2 to 17.9) | 16.8 (15.6 to 18) | 19.6 (18.4 to 20.7) |
| 40 % | 17.6 (15.4 to 19.6) | 17.8 (16.6 to 19.4) | 20.8 (19.6 to 21.9) |
| 20 % | 18.3 (15.6 to 20.8) | 18.7 (17.2 to 20.6) | 21.9 (20.8 to 23.3) |
| 0 % | 18.9 (15.6 to 21.4) | 19.7 (17.7 to 21.8) | 23 (21.8 to 24.3) |
<!-- end: rules -->

A driver goes onto the track when the lane beside it stands still: the slower the lane, the more do it. On the stretches where cars share the rails, keeping off is not possible and the rule changes nothing.

## Does the tram make the traffic less?
Only if many people change over and nobody new fills the road.
<!-- made: fewer -->
| Vehicles that leave the road | Trip by car compared with today |
|---|---|
| 0 % | 3.5 (2.9 to 4.0) times as long |
| 10 % | 3.1 (2.5 to 3.6) times as long |
| 20 % | 2.7 (1.9 to 3.1) times as long |
| 30 % | 2.2 (1.4 to 2.6) times as long |
| 40 % | 1.5 (1.1 to 2.1) times as long |
| 50 % | 1.1 (1.1 to 1.7) times as long |
| 60 % | 1.0 (1.0 to 1.1) times as long |
<!-- end: fewer -->

Who would change over:
<!-- made: change -->
| Today by | Would take the tram | Share of the people in the tram |
|---|---|---|
| bus | 73 % (60 % to 84 %) | 91 % (82 % to 97 %) |
| rickshaw | 25 % (11 % to 46 %) | 9 % (3 % to 18 %) |
| car | 1 % (0 % to 4 %) | 0 % (0 % to 1 %) |
| two-wheeler | 0 % (0 % to 0 %) | 0 % (0 % to 0 %) |
<!-- end: change -->

For comparison, not used to tune the model: on the bus corridor of Ahmedabad 47 % of riders came from buses, 25 % from rickshaws and 12 % from private vehicles. Here even more come from buses and fewer from private vehicles, so the model may be too strict with cars and two-wheelers. Even with Ahmedabad's share the change stays far below what would be needed.

What the model leaves out: people who take another street, travel at another time or stay at home. In a real street many would, and the queue would be shorter than here, but the other streets would be fuller.

## Choke points
<!-- made: choke -->
| Place | Toward | m from State Bank | Vehicles an hour today | With the tram | Why |
|---|---|---|---|---|---|
| Balmatta Road, Clock Tower | KSRTC | 366 to 426 | 2590 | 920 | junction, cars on the rails |
| Balmatta Road, Hampankatta | KSRTC | 726 to 806 | 2100 | 920 | junction, cars on the rails |
| KS Rao Road, Govinda Pai Circle | KSRTC | 1586 to 1646 | 1600 | 920 | junction, cars on the rails |
| MG Road, PVS Circle | KSRTC | 1806 to 1866 | 2140 | 920 | junction, cars on the rails |
| MG Road, Lalbagh | KSRTC | 2946 to 2986 | 2390 | 920 | junction, cars on the rails |
| MG Road, Lalbagh | State Bank | 2946 to 2966 | 2390 | 920 | junction |
| MG Road, PVS Circle | State Bank | 1786 to 1866 | 2140 | 920 | junction, cars on the rails |
| KS Rao Road, Govinda Pai Circle | State Bank | 1546 to 1646 | 1600 | 920 | junction, cars on the rails |
| Balmatta Road, Clock Tower | State Bank | 346 to 426 | 2590 | 920 | junction, cars on the rails |
| KS Rao Road, City Centre | State Bank | 1006 to 1126 | 3460 | 1410 | bus stop in the lane |
| MG Road, MG Road | State Bank | 2306 to 2326 | 3180 | 1550 | bus stop in the lane |
| Balmatta Road, Hampankatta | State Bank | 666 to 806 | 2100 | 1650 | junction |
<!-- end: choke -->

What would help:
<!-- made: fixes -->
| Change to the plan | Vehicles that would still have to leave |
|---|---|
| As planned | 56 % (50 % to 65 %) |
| Buses stop in bays, not in the lane | 56 % (50 % to 63 %) |
| Two lanes at the five big junctions | 19 % (1 % to 48 %) |
| Both | 5 % (0 % to 16 %) |
<!-- end: fixes -->

"Two lanes at the junctions" is only a test. At Hampankatta half the road is about 7 m wide and a track takes about 3 m of it, so it would need a wider road, or cars sent another way.

## Stops
The plan has a stop every 392 m on average.
<!-- made: stops -->
| Metres between stops | Minutes from end to end | Minutes longer from door to door than the best spacing |
|---|---|---|
| 250 | 13.6 (12.9 to 14.3) | 0 (0 to 0.1) |
| 300 | 12.7 (12.1 to 13.3) | 0 (0 to 0.2) |
| 350 | 11.8 (11.2 to 12.3) | 0.3 (0.1 to 0.7) |
| 400 | 11.3 (10.8 to 11.8) | 0.6 (0.3 to 1) |
| 500 | 10.3 (9.9 to 10.8) | 1.7 (1.1 to 2.5) |
| 600 | 9.8 (9.4 to 10.3) | 2.9 (2 to 3.9) |
| 800 | 9.3 (8.9 to 9.7) | 5.1 (3.9 to 6.8) |
| 1000 | 8.6 (8.3 to 9.1) | 8 (6.2 to 10.4) |
<!-- end: stops -->

Stops 250 to 400 m apart are within about a minute of each other. From 500 m on, people lose more by walking than they win by riding.

## How many trams
<!-- made: fleet -->
| Trams | One every ... minutes | Places an hour and direction |
|---|---|---|
| 4 | 10.2 (8.9 to 11.4) | 1230 (1070 to 1470) |
| 6 | 6.6 (5.8 to 7.4) | 1900 (1660 to 2230) |
| 8 | 4.9 (4.3 to 5.5) | 2560 (2230 to 3050) |
| 10 | 3.9 (3.4 to 4.3) | 3190 (2810 to 3770) |
| 12 | 3.3 (2.9 to 3.6) | 3830 (3400 to 4560) |
| 16 | 2.4 (2.1 to 2.7) | 5140 (4530 to 6050) |
<!-- end: fleet -->

## What the results lean on
<!-- made: lean -->
| Result | Assumptions it leans on most (rank correlation) |
|---|---|
| Minutes a tram takes | `keepOff` -0.82, `demand` 0.3, `doorsDead` 0.3, `priority` -0.17, `board` 0.16 |
| Vehicles that leave for the tram | `minute` -0.45, `comfort` 0.35, `change` -0.34, `fare` -0.33, `walkWeight` -0.33 |
| Minutes a car takes | `demand` 0.73, `free` 0.35, `green` 0.3, `buses` -0.28, `refill` 0.17 |
| Vehicles that would have to leave | `buses` 0.83, `doorsDead` 0.18, `walkWeight` 0.16, `perMetre` -0.15, `green` -0.13 |
<!-- end: lean -->
This shows how the model leans on its own assumptions. It proves nothing about real causes. The ones at the front of each row are worth measuring first.

## How it works
- The road is cut into pieces of 20 m. Its width today and in the plan comes from the model of the street, parked vehicles taken off. A piece lets through so many vehicles an hour per metre of width; junctions only for part of the hour; a bus at a stop blocks the lane.
- Vehicles are counted in cars: a two-wheeler is a quarter of one, a bus four and a half.
- Eight trams run one by one, wait for each other, for signals, for people getting on, and for vehicles on their track.
- People compare door to door: walking, waiting, crowding, rain, fare, parking, changing, habit. Their choice and the traffic are worked out in turn until both fit.
- Where buses stop is not mapped. The model puts one at the first ordinary piece of road at least 80 m past each tram stop, never in a junction or on the rails. This matters: in a trial with some of these stops inside junctions and on the rails, the road let through 38 % of today's vehicles instead of 58 %. So the real places of the bus stops should be mapped before anyone leans on the number.

## What it starts from
"read": we read the passage in the source. "seen": only a search result or a summary. "assumed": no source found.
<!-- made: seeds -->
| Name | Value | From | To | Basis | What |
|---|---|---|---|---|---|
| `perMetre` | 575 | 500 | 630 | read | Vehicles a road lets through in an hour per metre of width, counted in cars (PCU), while it flows ([source](https://www.wctrs-society.com/wp-content/uploads/abstracts/mumbai/WCTR2019_Mumbai_263.pdf)) |
| `free` | 30 | 25 | 36 | assumed | Speed of cars on an empty road here, km/h |
| `jam` | 0.085 | 0.07 | 0.1 | assumed | Cars (PCU) standing on one square metre in a jam: about 5.5 m by 2.1 m each |
| `green` | 0.5 | 0.4 | 0.65 | assumed | Share of the hour in which a big junction lets the main road go; no count of these junctions was open to us |
| `cycle` | 120 | 90 | 150 | assumed | One round of a signal or policeman, seconds |
| `demand` | 0.9 | 0.7 | 1.1 | assumed | Rush-hour traffic as a share of what today's narrowest place lets through. 1 = just full |
| `buses` | 60 | 30 | 120 | assumed | Buses an hour in each direction |
| `busStop` | 20 | 10 | 35 | assumed | Seconds a bus stands at a stop, in the road |
| `keepOff` | 0.6 | 0.2 | 0.95 | assumed | Share of drivers who stay off the tram's own track although their lane is jammed. Delhi: marking with enforcement cut intrusion into bus lanes by about half ([source](https://www.cseindia.org/content/downloadreports/52)) |
| `refill` | 0.5 | 0 | 1 | assumed | Share of the freed road that new car trips fill again. Studies of US cities find close to all of it in the long run ([source](https://www.nber.org/papers/w15376)) |
| `habit` | 8 | 2 | 18 | assumed | Minutes a driver would rather lose than leave the own car or two-wheeler at home |
| `board` | 2.7 | 1.5 | 4.6 | seen | Seconds for one person to get on at one door (US buses: card 2.7, cash 4.6) |
| `doorsDead` | 12 | 8 | 18 | assumed | Seconds at a stop beside boarding: doors open and close, start |
| `priority` | 0.4 | 0 | 0.8 | assumed | Share of the waiting at signals that a tram is spared (Helsinki: 44 % less, seen only as a search result) |
| `layover` | 150 | 90 | 300 | assumed | Seconds at each end of the line |
| `seats` | 210 | 180 | 240 | assumed | People in a full tram of 32 m |
| `fare` | 15 | 8 | 25 | assumed | Rupees for a ride |
| `walkSpeed` | 4.2 | 3.6 | 4.8 | assumed | km/h |
| `walkWeight` | 1.8 | 1.3 | 2.5 | assumed | A minute on foot feels like this many minutes in a vehicle |
| `waitWeight` | 1.5 | 1.36 | 2.5 | seen | A minute of waiting feels like this many (Dhaka 1.36) |
| `crowdWeight` | 0.8 | 0.3 | 1.5 | seen | Extra weight of a minute in a full vehicle (Mumbai trains 0.81 and more) |
| `comfort` | 3 | 0 | 8 | assumed | Minutes that a cool, smooth ride is worth |
| `minute` | 1.5 | 0.7 | 3 | assumed | Rupees a minute is worth |
| `aside` | 250 | 120 | 450 | assumed | Metres that homes and shops lie off the line, on average |
| `through` | 0.6 | 0.4 | 0.8 | assumed | Share of the traffic that comes from or goes to places beyond the line and would have to change |
| `change` | 8 | 4 | 15 | assumed | Minutes that changing feels like, waiting included |
| `parkHassle` | 4 | 1 | 9 | assumed | Minutes to find a parking place for a car |
<!-- end: seeds -->

Rain: a usual monsoon day makes a trip by road take 1.2 times as long, a heavy day 1.86 times (from Mumbai, flooding included). Mix of vehicles: half two-wheelers, 24 % cars, 20 % rickshaws, 6 % vans, assumed.

A real count of the junctions exists in a thesis at NITK (https://idr.nitk.ac.in/handle/123456789/17368). The server did not answer on 25 December 2026, so nothing from it is in here.

Made by `node scripts/tram-sim.mjs --write` (`src/improve/sim.js`, `src/improve/sim.seed.js`); all numbers in `src/data/tram-sim.json`.
