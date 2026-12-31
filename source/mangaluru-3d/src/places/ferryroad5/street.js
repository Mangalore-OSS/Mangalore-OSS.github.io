// Kulur Ferry Road, Building sites to Ladyhill Circle, 2000 to 2216.9 m from Kottara Chowki: what a map file has no field for yet. Marks on the ground, boards, vehicles that stood there. added.js puts it on top of place.json.
// Read from the Street View positions whose links stand in place.json, each tied to the divider in the same picture. ESTIMATED, 1 to 2 m. s, t as in ../ferryroad/line.js. Words on boards are invented or say only what is sold.
import { dress, strip, bars, EARTH, GREEN } from '../ferryroad/line.js';
import { words } from '../../real-names/index.js';

// General words of the boards that may show a real name: it stands in its own file in src/real-names, and nowhere here.
const names = {
  kfr5h1: { 'BANK': words('kfr5h1.bank', { en: 'BANK' }) },
  kfr5h4: { 'ARCADE': words('kfr5h4.arcade', { en: 'ARCADE' }) },
  kfr5h5: { 'FISH': words('kfr5h5.fish', { en: 'FISH' }) },
  kfr5k6: { 'EGGS': words('kfr5k6.eggs', { en: 'EGGS' }) },
};
/** Boards on fronts: from the left, height, width, height of the board. */
const signs = {
  kfr5h1: [{ x: 8, y: 10.7, w: 6, h: 1.12, t: 'HALL', bg: '#1f6a3a', fg: '#f0f0e6' }, { x: 0.6, y: 7.5, w: 17, h: 1.03, t: 'OFFICES', bg: '#c9ccd4', fg: '#2a3a7a' }],
  kfr5h4: [{ x: 0.4, y: 4.3, w: 3.6, h: 1.2, t: names.kfr5h4['ARCADE'].en, bg: '#cdbf98', fg: '#5a4a30' }, { x: 1.6, y: 7.4, w: 5, h: 1.03, t: 'COURSES', bg: '#c4392e', fg: '#f2efe8' }],
  kfr5h5: [{ x: 3, y: 2.8, w: 6.6, h: 1.46, t: names.kfr5h5['FISH'].en, bg: '#3a9ac4', fg: '#f0e04a' }],
  kfr5h6: [{ x: 3.4, y: 9.6, w: 6.4, h: 0.86, t: 'SCHOOL', bg: '#2a4a9a', fg: '#f0f2f4' }, { x: 0, y: 2.7, w: 12.4, h: 0.35, t: ' ', bg: '#5a5f62', fg: '#5a5f62' }],
  kfr5k6: [{ x: 12.4, y: 4.3, w: 3.6, h: 1.38, t: 'BILLS', bg: '#2a4a9a', fg: '#f0f2f4' }],
  kfr5h8: [{ x: 0.2, y: 0.9, w: 1.5, h: 1.7, t: ' ', bg: '#c4642c', fg: '#ffffff' }, { x: 1.9, y: 0.9, w: 1.4, h: 1.7, t: ' ', bg: '#3a2a24', fg: '#ffffff' }, { x: 3.5, y: 0.9, w: 1.4, h: 1.7, t: ' ', bg: '#a5302e', fg: '#ffffff' }],
};
const marks = [
  ...strip(EARTH, 2040, 2196, -11.6, -8),
  ...strip(GREEN, 2164, 2214, -11.3, -9.6),
  ...strip(GREEN, 2000, 2212, -0.5, 0.5),
  ...strip(EARTH, 2032, 2060, 8, 10.1),
  ...bars(2034.8, 0.9, 7.4, 3),
];
const vehicles = [
  ['hatch',2028.6,-9.4,186,'#e4e6e4'],
  ['scooter',2043,-11.4,100],
  ['scooter',2060.4,-10.8,80],
  ['bike',2062,-10.8,83],
  ['scooter',2063.8,-10.8,86],
  ['bike',2066,-10.8,89],
  ['scooter',2079,-10.6,95],
  ['hatch',2010.6,11.4,186,'#c4302e'],
  ['bike',2008,11.4,250],
  ['scooter',2006.4,11.4,254],
  ['bike',2004.8,11.4,258],
  ['scooter',2003,11.4,262],
  ['van',2001.8,13.4,190,'#e0e2e0'],
  ['suv',2011.6,9.4,10,'#e4e6e4'],
  ['bike',2019,16,250],
  ['hatch',2030.8,18.5,100,'#26304a'],
  ['hatch',2036.6,10.4,200,'#a9aeb2'],
  ['suv',2031.6,10.1,196,'#5a6470'],
  ['scooter',2043,11.4,240],
  ['scooter',2057.6,12.3,190],
  ['hatch',2041.6,18.5,100,'#e4e6e4'],
  ['hatch',2089,10.9,188,'#c4302e'],
  ['bike',2080,11.8,240],
  ['scooter',2078.4,12.1,245],
  ['scooter',2084.6,14.3,240],
  ['bike',2092,14.3,240],
  ['suv',2130,9.4,186,'#a5302e'],
  ['suv',2143.4,9.4,186,'#e4e6e4'],
  ['scooter',2150,10.4,190],
  ['truck',2156.8,9.7,200],
  ['scooter',2161.8,10.9,200],
  ['hatch',2158.6,9.4,10,'#e4e6e4'],
  ['auto',2175.6,9.4,186],
  ['scooter',2168,10.9,220],
  ['bike',2165,11.4,230],
  ['scooter',2200.4,12.1,262],
  ['bike',2199,12.1,265],
  ['scooter',2197.6,12.1,268],
  ['bike',2205,12.1,271],
  ['scooter',2207.4,12.1,274],
  ['bike',2209,12.1,277],
];
const boards = [
  [2202.2,-11.3,2209.6,-11.1,2.6,3.1,'COURSES','#e6d62c','#a5302e'],
  [2180.8,-11.6,2186,-11.4,1.2,2.3,'SCHOOL','#dcd0a8','#3a3430'],
  [2150.4,-12.4,2155,-12.4,2.9,0.9,'SCHOOL','#e4e6ea','#2a4a8a'],
  [2186.6,-13.4,2188.6,-14.8,2.1,2.1,' ','#8a5a30','#f0e8d0'],
];
const hoardings = [
  [2035.4,-16.3,2036.4,-12.3,4.8,6.5,' ','#c9b49a','#ffffff'],
  [2198,-17.6,2200.6,-12.9,4.8,6.9,'CLOTHES','#2a2226','#e0b868'],
  [2182.6,17.6,2184,12.9,3.1,6.7,' ','#7a3a24','#ffffff'],
];
const tufts = [
  [2000,2212,-0.55,0.55,900],
  [2164,2214,-11.1,-9.6,110],
  [1998,2018,-10.9,-8.7,50],
];
const shrubs = [
  [2000,2055,-0.35,0.35,50,0.3,0.5,['fine','broad']],
  [2055,2170,-0.12,0.34,300,0.66,0.8,['fine','broad'],26],
  [2170,2178,-0.3,0.3,8,0.25,0.4,['fine']],
  [2178,2196,-0.12,0.34,48,0.66,0.8,['fine','broad'],26],
  [2196,2212,-0.3,0.3,16,0.25,0.45,['fine','flower']],
  [1997,2004,-11.6,-10.6,10,0.35,0.6,['fine','broad']],
  [1998,2003,-16.8,-13.8,8,0.8,1.3,['broad']],
  [2019,2037,-15.8,-14.4,26,0.6,1.1,['broad','fine','flower']],
  [2058,2150,-18.5,-13.1,70,1.2,2.2,['vine','broad','fine']],
  [2150,2180,-20.2,-13.4,20,0.9,1.7,['vine','broad']],
  [2164,2213,-11.4,-10.4,34,0.25,0.42,['fine']],
  [2196.8,2213,-16.8,-12.6,14,0.9,1.6,['broad','vine']],
  [1995,2006,11.8,16,16,0.7,1.4,['vine','broad']],
  [2032,2050,15.5,16.8,18,0.6,1.1,['broad']],
  [2108.6,2181,17.1,23.4,60,1,1.9,['vine','broad']],
  [2202,2211,12.6,15.1,14,0.7,1.3,['vine','broad']],
  [2182.6,2187,13.4,16.3,8,0.8,1.4,['broad','vine']],
];
const lids = [
  [2000.8,-10.4,'plate',1.4,2.2],
  [1998.6,-10.9,'round',1],
  [2003.4,-10.8,'round',0.9],
  [2014,-10.2,'grate',1.2,6.4],
];
const cabinets = [
  [2036.6,13.1,1.2,0.7,1.6,0.5,270],
];
const transformers = [
  [2026,15.6,2024,15.6,4.3],
  [2034.6,15.1,2031.6,15.5,3.8],
  [2142.6,17.6,2138.6,18.1,3.4],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[-26,42,3.9],[-27,42,4.01],[-28,42,4.07],[-24,41,4.18],[-29,42,4.12],[-25,41,4.3],[-26,41,4.55],[-27,41,4.8],[-28,41,4.94],[-24,40,5.1],[-25,40,5.42],[-29,41,5.26],[-26,40,5.68],[-27,40,5.78],[-28,40,5.98],[-24,39,6.08],[-25,39,6.35],[-29,40,6.21],[-26,39,6.48],[-27,39,6.75],[-28,39,7.01],[-25,38,7.28],[-29,39,7.28],[-26,38,7.55],[-27,38,7.82],[-28,38,8.1],[-29,38,8.24],[-25,37,8.38],[-30,38,8.49],[-26,37,8.6],[-27,37,9.15],[-28,37,9.15]];

export const withStreet = (p) => dress(p, { from: 2000, to: 2216.9, seed: 5105 /* parked vehicles: src/traffic.js */, wide: 24, marks, vehicles, boards, hoardings, tufts, shrubs, lids, cabinets, transformers, land, names, signs });
