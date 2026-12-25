# An imagined tram line, State Bank to KSRTC

**This is imagined. It is nobody's plan: not the city's, not a company's, and no permission, cost or demand stands behind it.** It belongs to the "what could it look like" part of this work (`src/improve/`), kept apart from the real street. Switch it off and today's street comes back.

Two tracks run from the State Bank bus stand by Bunder Road, the clock tower, Balmatta Road, Hampankatta, KS Rao Road, Govinda Pai Circle, PVS Circle, MG Road and Lalbagh to the KSRTC bus stand on George Fernandes Road. A line could go on along MG Road toward Udupi; that is a direction only and is not drawn.

## In numbers
<!-- made: numbers -->
- Length: 3.18 km, 9 stops, two tracks all the way, 8 trams. End to end with every stop and the turn: 11 minutes in the model, with no waiting at signals or for other traffic.
- Tightest bend: 25 m (the tram drawn here needs 25). Steepest 20 m: 6.2 in 100.
- Cars keep a lane of their own on 87 % of the way toward KSRTC and on 72 % toward State Bank. On the rest, 422 m and 879 m, they drive on the tram's line behind it.
- Roadside parking: none. In the model of today 68 two-wheelers and 78 cars, rickshaws and vans stand between the kerbs along the line. (The model shows an ordinary day; it is no count.)
- Posts that would have to move: 2 poles, 64 lamps, most of them the lamps on today's dividers. New lamps stand between the two tracks.
<!-- end: numbers -->

## Stops
<!-- made: stops -->
| Stop | m from State Bank | Platform to KSRTC, m wide | Platform to State Bank, m wide |
|---|---|---|---|
| State Bank | 0 | - | 2.4 |
| Clock Tower | 499 | 3.0 | 3.0 |
| Hampankatta | 833 | 2.4 | 2.4 |
| City Centre | 1144 | 2.4 | 2.4 |
| Navabharath Circle | 1424 | 2.4 | 2.4 |
| PVS Circle | 1892 | 2.1 | 2.7 |
| MG Road | 2366 | 2.7 | 2.7 |
| City Corporation | 2813 | 3.0 | 3.0 |
| KSRTC Bus Stand | 3137 | - | 2.4 |
<!-- end: stops -->

## Rules of this plan
- The kerbs and footpaths of today stay where they are. The tracks take the middle of the road, today's dividers included. Palms and planting on those dividers go too.
- No car, rickshaw or two-wheeler parks at the roadside along the line: there is no space for it. The same holds for the shorter tram plans.
- Where less than 2.95 m would be left beside the tracks, cars follow the tram and wait behind it at a stop.
- The line takes Bunder Road, because the junction at Telecom House Road bends too sharply for a tram. Bunder Road is one-way today; cars pass to the left of both tracks there, also of the trams that come the other way.
- At the clock tower one track passes on each side, and the tower and its island stay.

## Electric line
- One wire over each track, 5.6 m over the rail (5.0 to 5.8 in the standards we read, see `src/improve/SOURCES.js`), held by posts between the two tracks at most 28 m apart. Where no post can stand (junctions, the clock tower), cross wires hold it from the sides.
- The wire goes from side to side a little, so that it does not wear a groove into the strip on the tram's roof.
- Substations, feeder cables and the state of today's power poles have not been looked at. Crowns of trees over the track would have to be cut back.

## Doors and people
- Doors open when the tram stands and stay open while someone is in them. People wait behind the yellow strip, let others out first and then get on.
- They are imagined and only show how much room a platform has. Their number is no forecast.

## What this cannot tell
- Pipes, cables and drains under the tracks, the strength of the ground, plots and rights, how many people would ride, what it would cost.
- How traffic would really change. The vehicles in the model drive by simple rules. Their queues show where the space is short, not how long a journey would take.
- Widths come from the model of the street. The dataset says of each street how its width is known: measured, mapped or estimated.

Made and checked by `node scripts/check-tram.mjs --write`; traffic with the trams by `node scripts/check-drive.mjs long normal 3`.

What the line would do to the traffic, how far apart stops should be and where the road would choke: a what-if model in `docs/TRAM-SIM.md`.
