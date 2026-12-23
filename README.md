# Mangalore datasets

Public civic-data views for Mangaluru, Dakshina Kannada, and nearby Karnataka areas.

This repository is a community effort to collect public records, clean them into reusable files, and publish simple charts or record explorers that are easier to read than scattered PDFs, tables, and source pages. The site is intentionally plain: the goal is to help people inspect local data, check sources, and understand caveats.

Open the site: [mangalore-oss.github.io](https://mangalore-oss.github.io/)

## What we are building

- Public-facing visualizations for local datasets.
- Clean CSV and JSON files that can be inspected without special tools.
- Source manifests and quality notes so claims can be checked.
- Lightweight static pages that can run on GitHub Pages.

This is not an official government release. It is a public-interest data project built from public sources, with limitations documented alongside the data.

## Current views

### Birth and death rates

Interactive chart for birth rates, death rates, and the gap between them for Mangaluru, Dakshina Kannada, and nearby comparator areas.

- View: [`visualization/birth-death-mangalore/`](visualization/birth-death-mangalore/)
- Data: [`data/birth-death-statistics/`](data/birth-death-statistics/)
- Scope: 2001 to 2024 Karnataka Civil Registration System annual reports.

### Mangaluru in the news

A scroll story that flies over a 3D map of the city: 21,615 news stories by year, topic and source, crash stories by month, weekday and place, and the monsoon.

- View: [`visualization/mangalore-in-the-news/`](visualization/mangalore-in-the-news/)
- Older chart version (its `data/` folder is the source for the story): [`visualization/mangalore-in-the-news-old/`](visualization/mangalore-in-the-news-old/)
- Scope: 21,615 deduplicated public news records, with checked map points.
- Note: These are news records, not police, hospital, traffic, or rainfall records.

### Can a school bell clear the road?

A scroll film in 3D with a live traffic simulation: what happens to the jam if schools start at other times, in the morning and in the evening, what happens if a street is closed, and which cities tried it. Ring the bells yourself and simulate a morning on your own device.

- View: [`visualization/school-bell-timing/`](visualization/school-bell-timing/)
- Data: [`data/school-bell-timing/`](data/school-bell-timing/) · scripts: [`scripts/school-bell-timing/`](scripts/school-bell-timing/)
- Scope: 61 schools, 1,637 km of road lanes, 172 street changes, about 17,000 simulated mornings and evenings.
- Note: a theoretical model. Most school hours and pupil numbers are assumed, and it matches the counted traffic on only 2 of 7 roads.

### Smart City tenders

Searchable public-safe extract of Mangaluru Smart City tender, project, work-order, document, and source-reference records.

- View: [`visualization/smart-city-tenders/`](visualization/smart-city-tenders/)
- Data: [`data/smart-city-tenders/`](data/smart-city-tenders/)
- Scope: selected public-record corpus around Mangaluru Smart City and related public works.

### Place-name meanings

What Mangaluru-area place names mean: a community list from r/mangalore, the word pieces inside names along the coast, and where each meaning comes from. Opens with a short scroll film, then a searchable map and explorer.

- View: [`visualization/place-name-meanings/`](visualization/place-name-meanings/)
- Data: [`data/place-name-meanings/`](data/place-name-meanings/)
- Scope: 111 listed names with meanings, about 2,250 more coast names from OpenStreetMap read for their word pieces, 18 sources (Reddit threads and Tulu research blog posts), and 19 follow-up or conflicting claims.
- Note: These are source-finding and normalization files, not authoritative etymology claims.

### Mangaluru city buses

A 3D terrain map of the numbered city bus routes. Search any place, landmark or road, with forgiving spelling. Find routes that link two places, including one change, with rough times. Or watch simulated buses move through a day; hover a bus to see its route.

- View: [`visualization/dk-bus-routes/`](visualization/dk-bus-routes/)
- Data: [`data/dk-bus/`](data/dk-bus/) · scripts: [`scripts/dk-bus/`](scripts/dk-bus/)
- Scope: 239 routes (228 drawn), 214 stop names (166 placed), 2,317 searchable places.
- Note: the route lists are old: the operators' association list (archived 2015–2017) and a Wikipedia table flagged out of date since 2023. Route lines are approximate, and bus times are simulated from listed frequencies, not a timetable.

### Mangaluru in 3D

A true-scale 3D copy of one part of the city that you can drive, ride or walk through: Bunts Hostel, KRR Road, Court Road, and KS Rao Road from PVS Circle to City Centre. The outside of the St Aloysius campus and Light House Hill can be looked at too. Change the weather and the time of day, see where traffic slows down, or lay trams and cycle lanes over today's road. Work in progress: about 0.19 % of the city's streets so far. Phones get one route for now, Bunts Hostel to City Centre; computers get everything.

- View: [`visualization/mangaluru-3d/`](visualization/mangaluru-3d/), and the race to City Centre: [`visualization/mangaluru-3d/race/`](visualization/mangaluru-3d/race/)
- Data, kept apart from the game: [`data/mangaluru-3d/`](data/mangaluru-3d/) · code: [`source/mangaluru-3d/`](source/mangaluru-3d/)
- Scope: 2.4 km of road, 193 buildings, 104 lamp poles, 490 trees, each with its source and date. Inland Ornate is marked as not confirmed yet.
- Note: about three quarters of the values are estimates read from pictures, not measured on the street. People and traffic are simulated, trams and cycle lanes are ideas. The data says for every part which is which, and how to correct it.

## Repository layout

```text
index.html                         Main landing page
visualization/                     Published chart and explorer pages
data/                              Public CSV, JSON, manifests, and notes
assets/                            Shared CSS and UI state helpers
source/mangaluru-3d/               Code that Mangaluru in 3D is built from
scripts/dev-server.mjs             Small local static server
```

## Run locally

No build step is required. Only Mangaluru in 3D is built, from `source/mangaluru-3d/`; the finished page is already here.

```bash
node scripts/dev-server.mjs
```

The server prints a local URL, usually `http://127.0.0.1:4173/`.

## Data principles

- Keep source links near the data.
- Mark extraction problems instead of hiding them.
- Avoid claims the source files do not support.
- Prefer public-safe, portable files over private local traces.
- Make charts readable first, then keep raw files available for audit and reuse.

## Contributing

Useful contributions include source checks, corrections, better documentation, additional public datasets, accessibility fixes, and clearer visual explanations. When adding data, include the source, access date, known caveats, and any transformation steps needed to reproduce the public file.
