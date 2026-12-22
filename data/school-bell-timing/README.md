# School bells and traffic in Mangaluru

Where the city's schools are, when they start, and what a traffic simulation says would happen if they started at other times. This is the data behind the [scroll film](../../visualization/school-bell-timing/).

> **These are results of a model, not measurements.** Streets and school positions are real. Most start times, pupil numbers and all traffic that is not school are assumed. The model comes close to the counted traffic on only 2 of 7 roads. Use it to decide what to measure, not to decide what to do.

## In short

| Bells | Morning | Evening |
| --- | --- | --- |
| No school at all | −11 % | −24 % |
| Three early groups: 7:00, 7:20, 7:40 | −14 % | 0 % |
| Three groups from 7:45, half an hour apart | +2 % | +2 % |
| Everyone at 8:30 | +26 % | +4 % |
| Everyone at 9:45 | +145 % | +20 % |

Change in the time lost by all vehicles, against today's estimated bells. The middle of 36 groups of drivers in the morning and 30 in the evening. The spread is wide: see `low_percent` and `high_percent`.

## Files

| File | What it is |
| --- | --- |
| `schools.csv` | **Start here.** 61 schools and pre-university colleges: position, hours, pupils, and where each value comes from |
| `bell_plans.csv` | Ten ways of setting the bells, in the morning, in the evening, and with lighter and heavier traffic |
| `bell_grid.csv` | Three groups of schools, 36 combinations of first bell and gap |
| `assumptions.csv` | The same plans when one assumption is changed, 14 times |
| `street_changes.csv` | 172 streets closed or made one-way |
| `drivers.csv` | From almost nobody to everybody looking for a quicker way |
| `traffic_counts.csv` | Seven counted roads, and what the model gives there |
| `source_manifest.csv` | Every source, with its link and date |
| `data_dictionary.csv` | What the columns mean |

## What is missing

- **Hours of 46 of the 61 schools.** The model draws them at random from the hours that were found.
- **Pupil numbers of 52 of them.** 900 in a school, 700 in a pre-university college and 250 in a government school are assumed.
- **How children travel** to each school. The model uses one survey of 150 pupils in Mangaluru, and the difference between private and other schools from Hyderabad.
- **Newer traffic counts.** Those used are from 2017 and 2018.

If you know a school's hours, please correct `schools.csv` and say where you know it from.

## Run it again

The simulation is in [`visualization/school-bell-timing/src/sim.js`](../../visualization/school-bell-timing/src/sim.js), the bell plans in `plans.js` next to it. The scripts in [`scripts/school-bell-timing/`](../../scripts/school-bell-timing/) run every case and need only Node and Python.

## Licences

- Streets and school positions: © OpenStreetMap contributors, ODbL 1.0.
- Hours, pupil numbers and traffic counts are facts read from the linked pages.
