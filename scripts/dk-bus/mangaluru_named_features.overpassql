[out:json][timeout:180];
(
 nwr["name"]["place"](12.72,74.76,13.08,75.0);
 nwr["name"]["amenity"~"^(school|college|university|hospital|clinic|place_of_worship|bus_station|marketplace|cinema|theatre|library|townhall|courthouse|police|post_office|community_centre|arts_centre|stadium|bank|fuel|restaurant|cafe|fast_food)$"](12.72,74.76,13.08,75.0);
 nwr["name"]["tourism"](12.72,74.76,13.08,75.0);
 nwr["name"]["leisure"~"^(park|stadium|sports_centre|garden|playground)$"](12.72,74.76,13.08,75.0);
 nwr["name"]["shop"~"^(mall|department_store|supermarket)$"](12.72,74.76,13.08,75.0);
 nwr["name"]["historic"](12.72,74.76,13.08,75.0);
 nwr["name"]["railway"~"^(station|halt)$"](12.72,74.76,13.08,75.0);
 nwr["name"]["landuse"~"^(residential|commercial|industrial|retail)$"](12.72,74.76,13.08,75.0);
 nwr["name"]["office"~"^(government|company)$"](12.72,74.76,13.08,75.0);
 way["name"]["highway"~"^(trunk|primary|secondary|tertiary|residential|unclassified|living_street)$"](12.72,74.76,13.08,75.0);
 node["name"]["highway"="bus_stop"](12.72,74.76,13.08,75.0);
 nwr["name"]["building"]["building"!~"^(yes|house|residential|roof)$"](12.72,74.76,13.08,75.0);
);
out center tags;
