// The insides of the cars in carcabin.js, in the form of INSIDES in insides.js: name -> a promise of the function that builds it. The file is fetched only when somebody first gets into one of them, and only that one is built.
const cabin = (name) => () => import('./carcabin.js').then((m) => m[name]);
export const CAR_INSIDES = { sedan: cabin('heroSedan'), tall: cabin('heroTall'), suv: cabin('heroSuv'), bigsuv: cabin('heroBigSuv'), mpv: cabin('heroMpv'), van: cabin('heroVan') };
