// What the tram simulation (sim.js) starts from. Every number has a low and a high end, because hardly anything of it was measured in Mangaluru.
// basis: 'read' = the passage in the source was read; 'seen' = only a search result or a tool's summary was seen; 'assumed' = no source found, chosen by us.
const s = (value, low, high, basis, note, source) => ({ value, low, high, basis, note, ...(source ? { source } : {}) });
const HCM = 'https://www.wctrs-society.com/wp-content/uploads/abstracts/mumbai/WCTR2019_Mumbai_263.pdf', RAIN = 'WCTR2019_Mumbai_526, https://www.wctrs-society.com/', AHM = 'https://www.mdpi.com/2413-8851/2/4/95/htm';

export const SEED = {
  // the road
  perMetre: s(575, 500, 630, 'read', 'Vehicles a road lets through in an hour per metre of width, counted in cars (PCU), while it flows', HCM),
  free: s(30, 25, 36, 'assumed', 'Speed of cars on an empty road here, km/h'),
  jam: s(0.085, 0.07, 0.1, 'assumed', 'Cars (PCU) standing on one square metre in a jam: about 5.5 m by 2.1 m each'),
  green: s(0.5, 0.4, 0.65, 'assumed', 'Share of the hour in which a big junction lets the main road go; no count of these junctions was open to us'),
  cycle: s(120, 90, 150, 'assumed', 'One round of a signal or policeman, seconds'),
  demand: s(0.9, 0.7, 1.1, 'assumed', 'Rush-hour traffic as a share of what today\'s narrowest place lets through. 1 = just full'),
  buses: s(60, 30, 120, 'assumed', 'Buses an hour in each direction'),
  busStop: s(20, 10, 35, 'assumed', 'Seconds a bus stands at a stop, in the road'),
  // drivers
  keepOff: s(0.6, 0.2, 0.95, 'assumed', 'Share of drivers who stay off the tram\'s own track although their lane is jammed. Delhi: marking with enforcement cut intrusion into bus lanes by about half', 'https://www.cseindia.org/content/downloadreports/52'),
  refill: s(0.5, 0, 1, 'assumed', 'Share of the freed road that new car trips fill again. Studies of US cities find close to all of it in the long run', 'https://www.nber.org/papers/w15376'),
  habit: s(8, 2, 18, 'assumed', 'Minutes a driver would rather lose than leave the own car or two-wheeler at home'),
  // the tram
  board: s(2.7, 1.5, 4.6, 'seen', 'Seconds for one person to get on at one door (US buses: card 2.7, cash 4.6)'),
  doorsDead: s(12, 8, 18, 'assumed', 'Seconds at a stop beside boarding: doors open and close, start'),
  priority: s(0.4, 0, 0.8, 'assumed', 'Share of the waiting at signals that a tram is spared (Helsinki: 44 % less, seen only as a search result)'),
  layover: s(150, 90, 300, 'assumed', 'Seconds at each end of the line'),
  seats: s(210, 180, 240, 'assumed', 'People in a full tram of 32 m'),
  fare: s(15, 8, 25, 'assumed', 'Rupees for a ride'),
  // passengers
  walkSpeed: s(4.2, 3.6, 4.8, 'assumed', 'km/h'),
  walkWeight: s(1.8, 1.3, 2.5, 'assumed', 'A minute on foot feels like this many minutes in a vehicle'),
  waitWeight: s(1.5, 1.36, 2.5, 'seen', 'A minute of waiting feels like this many (Dhaka 1.36)'),
  crowdWeight: s(0.8, 0.3, 1.5, 'seen', 'Extra weight of a minute in a full vehicle (Mumbai trains 0.81 and more)'),
  comfort: s(3, 0, 8, 'assumed', 'Minutes that a cool, smooth ride is worth'),
  minute: s(1.5, 0.7, 3, 'assumed', 'Rupees a minute is worth'),
  aside: s(250, 120, 450, 'assumed', 'Metres that homes and shops lie off the line, on average'),
  through: s(0.6, 0.4, 0.8, 'assumed', 'Share of the traffic that comes from or goes to places beyond the line and would have to change'),
  change: s(8, 4, 15, 'assumed', 'Minutes that changing feels like, waiting included'),
  parkHassle: s(4, 1, 9, 'assumed', 'Minutes to find a parking place for a car'),
};
/** Rain: what a trip by road takes compared with a dry day. From daily rain in Mumbai (flooding included); rain over the year from the normals 1991-2020 for Mangaluru. */
export const WEATHER = {
  dry: { road: 1, walk: 1, two: 0, basis: 'read', note: 'No rain' },
  rain: { road: 1.2, walk: 1.4, two: 4, basis: 'read', note: 'A usual monsoon day, 8 to 15 mm. Travel times read, the effect on people assumed', source: RAIN },
  heavy: { road: 1.86, walk: 2, two: 10, basis: 'read', note: 'A heavy day, 36 to 64 mm, water on the road. Travel times read, the effect on people assumed', source: RAIN },
};
export const RAIN_MM = { note: 'mm a month, normals 1991-2020', values: [0.5, 3.1, 26.6, 28.9, 184.7, 928.1, 991.6, 780.5, 411.5, 198.8, 87.4, 16.4] };
/** Who is on the road: share of vehicles, cars' worth of road (PCU) and people in each. PCU of two-wheeler, rickshaw, car and big vehicles read, the mix assumed. */
export const MIX = { two: { share: 0.5, pcu: 0.25, people: 1.4 }, car: { share: 0.24, pcu: 1, people: 1.7 }, auto: { share: 0.2, pcu: 1.2, people: 2.1 }, van: { share: 0.06, pcu: 2.05, people: 1 }, bus: { pcu: 4.5, people: 35 }, basis: 'mix and people assumed, PCU read', source: HCM };
/** Riders of the Ahmedabad bus corridor before it opened: how few came from cars. Used to judge the result, not to make it. */
export const COMPARE = { ahmedabad: { bus: 0.47, auto: 0.25, private: 0.117, walk: 0.023, basis: 'seen', source: AHM }, melbourne: { own: 21.4, mixed: 15.8, city: 9.6, unit: 'km/h', basis: 'seen', source: 'https://danielbowen.com/?p=23331' } };
