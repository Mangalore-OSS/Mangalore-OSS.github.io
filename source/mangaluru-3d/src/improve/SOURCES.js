// Where the numbers come from, and the honest answer on the hill. Pages were read on 2026-12-22 unless a line says otherwise.
export const SLOPE = {
  answer: 'The tram does not go up Court Road. It goes the flat way round: Bunts Hostel, KRR Road, Navabharath Circle, KS Rao Road, City Centre.',
  why: [
    'In this model Court Road averages about 8 in 100, but it is much steeper in places: 9.5 to 13.3 in 100 over 10 m. The heights are surveyed or estimated from open data, not levelled on site.',
    'Its lower part is only about 7.6 m wide, too narrow for two tracks and too narrow for one track with a footpath.',
    'Only special lines climb like that: small single trams in Lisbon (13.8), the mountain line in Linz (11.6). Sheffield runs a 10 in 100 hill, but with a motor on every axle, which cost it the low floor over the bogies.',
    'Monsoon rain and wet leaves on rails make braking downhill the hard part, not climbing.',
  ],
  route: 'On the way round nothing surveyed is steeper than about 5 in 100 (KRR Road 4.6), which every modern tram can climb. The stretch between KRR Road and KS Rao Road is not modelled in detail yet: its height is estimated and smoothed to 6 in 100.',
};
export const WHY_NO_WIRE = 'The tram has batteries and charges for half a minute under a bar at each stop. Tall festival chariots, street trees and the wires already there would all fight with an overhead line, and sea air is hard on thin copper. Several cities already run trams this way.';
const S = (what, from, url, note = '') => ({ what, from, url, read: '2026-12-22', note });
export const SOURCES = [
  S('Steepest tram and rail lines without a rack: Lisbon 13.8, Linz 11.6, Sheffield 10, Gmunden 9.6, Mainz 9.55, Portland Streetcar 8.75, Stuttgart 8.5', 'Wikipedia, List of steepest gradients on adhesion railways', 'https://en.wikipedia.org/wiki/List_of_steepest_gradients_on_adhesion_railways'),
  S('Lisbon line 28, 13.8 in 100', 'Guinness World Records', 'https://guinnessworldrecords.com/world-records/761204-steepest-railway-gradient-adhesion', 'Only seen as a search result, not opened.'),
  S('Every axle driven because of 10 in 100 hills, so the floor is low only between the bogies', 'Wikipedia, Siemens-Duewag Supertram', 'https://en.wikipedia.org/wiki/Siemens-Duewag_Supertram', 'Only seen as a search result, not opened.'),
  S('Gauge 1435 mm, tightest bend 25 m, tracks 3.35 m apart, 15 km/h below 50 m radius, 20 below 100, 30 below 240, 200 mm clear of the swept space', 'Yarra Trams, Infrastructure tram track design CE-019-ST-0006 v1.06 (2023)', 'https://yarratrams.com.au/media/1892/infrastructure-tram-track-design.pdf', 'The model uses 25 m, 3.5 m between tracks and these speeds.'),
  S('25 m is the usual smallest bend, Portland goes down to 18 m', 'Graebner, Jackson, Lovejoy 2007, hosted by NACTO', 'https://nacto.org/wp-content/uploads/2016/04/3-2_Graebner-Jackson-Lovejoy_Trackway-Infrastructure-Guidelines-for-Light-Rail-Circulator-Systems_2007.pdf'),
  S('Trams 2.3, 2.4 or 2.65 m wide, 3 to 9 parts, floor about 356 mm, five parts about 33 m. Battery or wire-free running in Kaohsiung, Newcastle, Parramatta, Canberra, Seville', 'Wikipedia, CAF Urbos', 'https://en.wikipedia.org/wiki/CAF_Urbos', 'The tram here is our own design: 2.4 m wide, three or five parts, no real maker or operator.'),
  S('Footpath 1.8 m (homes), 2.5 m (shops), 3.5 to 4.5 m (busy shopping), kerb at most 150 mm, tactile 300 mm, cycle track 2 m, lanes 3.5 m and down to 3.0, zebra 2 to 4 m, refuge 1.2 m', 'CCMC street design guidebook (GIZ), quoting IRC 103:2012, IRC 11:1962, IRC 86:1983', 'https://changing-transport.org/wp-content/uploads/Vol-4_CCMC_Quick-reference-guidebook-for-street-design.pdf', 'The IRC books themselves were not read.'),
  S('Cycle track 2 m one way, 3 m both ways', 'Cycles4Change design guidelines, Smart Cities Mission', 'https://smartnet.niua.org/indiacyclechallenge/wp-content/uploads/2021/09/C4C-Design-Guidelines.pdf', 'Only seen as a search result, not opened.'),
  S('Footpath design: clear walking width, furniture strip beside the kerb', 'ITDP India, Footpath design', 'https://www.itdp.org/wp-content/uploads/2014/07/Footpath-design-131030.pdf', 'Only seen as a search result, not opened.'),
  S('Cycles and tram rails: cross them squarely, keep cycles out of the rail grooves', 'Active Travel England', 'https://www.activetravelengland.gov.uk/planning-active-places/tram-tracks', 'Only seen as a search result, not opened.'),
];
/** Not found or not opened, so chosen by us. */
export const ASSUMED = ['Platform 0.30 m high, for a floor of about 0.35 m. The Indian Metrolite and British tramway guides refused to open.', 'The place of every stop, lamp, tree and bench.', 'Road and height between KRR Road and KS Rao Road (Navabharath Circle).', 'How many trams: two on the single track, three on two tracks.', 'Nothing under the road (pipes, cables, drains) has been looked at.'];
