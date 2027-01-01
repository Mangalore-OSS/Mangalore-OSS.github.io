# The old Kalasha circle at Pumpwell

Until December 2015 a large golden Kalasha stood in the middle of Pumpwell Circle. The circle went when work on the flyover began, and the Kalasha was moved on the night of 21 March 2016. Whoever walks near the circle today sees a small icon. One press shows the place as it was before the flyover; a second press brings today back.

This is a **memory**, not a map. Nothing of it is in the dataset, and nothing of the real street is changed: what it covers is put back number for number. It is off until somebody asks for it, and the code for it is fetched only when somebody stands near the circle.

## How it works

| File in `src/game/kalasha/` | What it does |
| --- | --- |
| `site.js` | Where everything stood, and the words. Only numbers |
| `when.js` | The icon: near the circle, on foot, on the ground. Draws nothing |
| `index.js` | In, there, back: what happens when, and that all is given back |
| `gone.js` | Today's flyover, its piers and the islands below it are not seen |
| `ground.js` | Ring road, garden, hedges, edge, lamp mast, old NH 66 |
| `pot.js` | The Kalasha |
| `drivers.js` | Vehicles that go round the circle |
| `night.js` | After dark: the lamps of the flyover do not burn, the mast beside the Kalasha does |

The icon comes within 130 m of the middle, K does the same as a press. The memory ends by itself 420 m away. Meanwhile there is only walking and looking, as in the remembered Kambala, whose flash and quiet keyboard it uses.

**Phones do not get it.** They do not have the flyover either, and it has never been measured on one.

## Sources

Looked at on 1 January 2027. Only links: no picture was copied, and none is used as a surface.

| What it shows | Link | Date of the picture |
| --- | --- | --- |
| The Kalasha from close by, the garden from a roof in the south-south-east, the edge from the ground | [Film of NH66 Mangalore](https://www.youtube.com/watch?v=e4dVXD7WkLA), at 0:13, 0:20, 0:35, 0:42, 0:50 | not given, before 2016 |
| The whole circle from a tall building in the north-north-west, the road mouths | [Film of Tulunadu United](https://www.youtube.com/watch?v=LwoDXp2C1Es), at 0:16 | 2012, by its title |
| The Kalasha at night while it was moved, four older pictures of the circle | [Daijiworld, 22 March 2016](https://daijiworld.com/news/newsDisplay?newsID=386218) | 21 March 2016, the older ones without a date |
| Height of 26 feet | the same, and [Daijiworld, February 2014](https://daijiworld.com/news/newsDisplay?newsID=219371) | text |
| Land of 43 cents | [News Karnataka, 28 August 2025](https://newskarnataka.com/mangaluru/iconic-kalasha-reinstated-at-pumpwell-mahaveer-circle-after-nine-years/28082025/) | text |
| Middle and ring road, directions of the roads | OpenStreetMap as it was on 1 January 2014, © OpenStreetMap contributors | 1 January 2014 |

## What is known, and what is not

- **From a map:** the middle of the circle and the directions of its roads. In the map of 2012 the circle lies about 16 m further east; the one of 2014 fits the roads better and is used.
- **From a text:** height of the Kalasha, 26 feet with its legs. Later reports say 30 feet.
- **From a text, not certain:** the garden is drawn as a circle of 47 m, which is 43 cents. The report does not say whether the 43 cents are the old garden or today's plot. Measured against the cars in the first film, 47 m fits.
- **Estimated from the films:** everything else that one can see in them: shape of the pot, band of scrolls, eight leaves, three legs, three paths, hedges, lamp mast, boards, yellow and black edge with its rail, small islands, the low divider in the north.
- **After dark:** that the mast burned, its white light and its strength are estimated. No picture of the circle at night from before the move was found.
- **Imagined:** height of the ground (today's is taken), width of the earth beside NH 66, each single plant, the lane marks in the south, which vehicles drive there.
- **Left out:** the advertising boards round the circle, the words on the boards in the garden, people.
- **The houses are those of today.** Only two towers and a low building in front of them, north-west of the circle, are taken away, because they are not in the second film. Other houses, trees, walls and signs beside the roads may also be younger than 2016.
- The sources name two years for the Kalasha, 2003 and 2006. So no year is written in the game.

## Check

`node scripts/check-kalasha.mjs`
