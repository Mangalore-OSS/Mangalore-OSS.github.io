# Plants: as serious as buildings

Trees, palms, bushes and undergrowth are part of the record of the city. Which kinds grow where is worth knowing by itself, so every plant that can be told apart is written down with its kind, and with how sure we are.

## The way to work

1. **Look first.** Street View shows most plants of a street: coconut palms over the walls, rain trees, mango, bougainvillea. Go through the pictures of your stretch once only for the plants. Note the link and the date, as for a building.
2. **Name it.** Leaf, bark, outline, fruit and flower together. If the picture does not settle it, write the group (`broad`, `fine`) and leave the species empty. A wrong name is worse than none.
3. **Is the species already there?** Look in `src/flora/species.js`. If yes, use it: place, height, lean. Do not write another palm or bush of your own.
4. **If not, match it once.** Take the best picture, write the species as numbers (below), and compare the picture and the model from the same side in `plants.html` until nothing big differs. From then on it grows everywhere.
5. **Place it.** Trees one by one where the picture shows them one by one: position, height, crown. Beds, hedges and wild ground as an area with kinds and how thick they stand.
6. **Compare in the street**, from the spot of the picture, with the same heading and field of view: outline against the sky, how much one sees through, colour, what stands below it.

A place is not finished before its plants have been compared, just like its fronts.

## A species is a set of numbers

`src/flora/species.js` holds one entry for each species: ranges for the length and number of leaves, how they bend and hang, stem, fruit, colours, names, and in `seen` the pictures it was matched to. Each plant takes its own values out of these ranges, by the place it stands on. So no two are alike, and the same plant looks the same on every visit.

| Species | In code | Tell it by |
| --- | --- | --- |
| Coconut palm, *Cocos nucifera* | `coconut` | leaves of 4 to 5 m, the old ones hang like curtains; stem swollen at the foot, mostly leaning; nuts in the crown |
| Areca palm, *Areca catechu* | `areca` | very thin straight stem with white rings, smooth green sheath, small crown of about ten leaves, nuts below the sheath |
| Royal palm, *Roystonea regia* | `royal` | thick pale stem like a column, long green sheath |
| Golden cane palm, *Dypsis lutescens* | `cane` | many thin yellowish stems from one foot, in beds and pots. Sold as "areca", but another plant |
| Brush palm on the divider of Balmatta Road, **species not settled** | `brush`, `brush2` (`src/places/clocktower.palm.js`) | about 5 m, smooth grey stem, leaves full like a brush because the leaflets stand out all round the stalk. Foxtail palm, *Wodyetia bifurcata*, is possible; it is not areca. Needs a near picture of one leaf and of the fruit (Street View `vUR5OoydQYd07JlPLheK_w`, heading 300, May 2025) |
| The same palm as it stands on the divider from Hampankatta to the clock tower, **species not settled** | `brushlow`, `brushlow2` (`lowpalm` in `src/places/clocktower.palm.js`) | short and thick, 3 to 3.5 m in all, dense drooping crown, leaves only 1.3 m long (s19, lines 6 and 7) |
| Sealing-wax palm, *Cyrtostachys renda* | `sealing` | scarlet sleeves under the crowns, a clump of thin ringed stems, stiff upright leaves. In the planter of the hotel on MG Road |

**Kinds to look for along these streets.** General knowledge, to help naming from a picture; it is not a record that they stand here.

| Kind | Tell it by |
| --- | --- |
| Rain tree, *Samanea saman* | very wide flat umbrella crown, wider than high, over half a road; fine divided leaves that fold in the evening; thick low branches |
| Peepal, *Ficus religiosa* | heart-shaped leaves with a long drawn tip that tremble; pale trunk with ribs; often a platform round its foot |
| Banyan, *Ficus benghalensis* | roots hanging from the branches down to pillars; big oval leathery leaves |
| Mango, *Mangifera indica* | dense dark round dome; long narrow leaves in bunches, new ones reddish or yellow-green |
| Jackfruit, *Artocarpus heterophyllus* | dark glossy dense crown; large fruit straight from the trunk |
| Indian almond (badam), *Terminalia catappa* | branches in flat storeys; big leaves, some turning red |
| Gulmohar, *Delonix regia* | flat light crown, feathery leaves, red flowers from about April to June, long woody pods |
| Copperpod, *Peltophorum pterocarpum* | feathery leaves, upright yellow flowers, flat copper-brown pods |
| Mast tree (false ashoka), *Monoon longifolium* | narrow column, long hanging leaves with waved edges. Old and uncut it is up to 6 m wide, ragged, with leaves down to 2 m: `mastfull` (`src/places/clocktower.trees.js`) |
| Pongam, *Pongamia pinnata* | round crown, shining leaves in fives to sevens, small flat pods |
| Neem, *Azadirachta indica* | leaves divided into toothed sickle-shaped leaflets, light airy crown |
| Tamarind, *Tamarindus indica* | dense round crown of very small leaflets, brown curved pods |
| Frangipani, *Plumeria* | thick blunt branches, leaves in tufts at their ends |
| Banana, *Musa* | no wood; very large leaves torn in strips |

In a place: `P.palm(e, n, height, [lean e, lean n], leafLength, leaves, 'areca')`, or `P.grow('areca', e, n, size)`. For a clump use `P.palms.add('cane', ...)` several times.

## What stays a model of its own

Some trees are landmarks: the banyan at the foot of Court Road with its hanging roots. Such a tree is built once, from many pictures, as its own thing. It is not a set of ranges.

## Costs

- A coconut palm near the viewer has about 4,000 triangles, an areca about 2,500. Far away the light version takes over.
- Leaves of one part are drawn together. Never add a mesh for a single plant.
- Phones keep the plain palms and get no extra plants.
- Random numbers for a plant come from `own(e, n)` in `src/flora/palm.js`, not from the shared row: a better plant must not move anything else.
