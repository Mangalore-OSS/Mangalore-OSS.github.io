# School bells: how to run the simulation again

You need Node 20 or newer and Python 3. Work in an empty folder outside the repository, because the runs write large files. `S` is this folder.

1. `node S/run.mjs raw.json` runs every plan, the squares, the changed assumptions, the drivers and all streets. It takes one to two hours. `N=3` in front limits it to three processes at a time and saves memory.
2. `MORE=1 node S/run.mjs more.json` adds more groups of drivers for the plans, `WIDER=1 node S/run.mjs wider.json` for the squares and the changed assumptions.
3. `SURE=list.json node S/run.mjs sure.json` runs chosen streets again on twelve groups of drivers. `list.json` holds rows such as `["morning", "KS Rao Road", "closed"]`.
4. `python3 S/results.py` puts them together and prints the tables.

`streets.mjs` finds the streets that can be closed or made one-way. The simulation itself is `visualization/school-bell-timing/src/sim.js`, the bell plans are in `plans.js` next to it.
