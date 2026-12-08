/* ============================================================
   Pawtrail Voyages — tour packages (landing accordion + country pages)
   ============================================================ */
const TIMG = (id) => "https://images.unsplash.com/photo-" + id + "?auto=format&fit=crop&w=1000&q=80";
window.TOURS = [
  { id:"namibia-safari", title:"Namibia: Dunes & Desert Stars", countrySlug:"namibia", countryName:"Namibia", days:6, priceUSD:2890, badge:"Best seller",
    image:TIMG("1509316785289-025f5b846b35"),
    description:"From Windhoek into the Namib: climb Sossusvlei at dawn, sleep under desert stars and track elephants in Etosha.",
    highlights:["Sunrise climb up Big Daddy dune","Deadvel clay pan photography walk","Etosha waterhole game drives","Stargazing camp in the NamibRand"],
    itinerary:[{day:1,title:"Windhoek to NamibRand",desc:"Drive into red desert; sunset walk and star talk."},{day:2,title:"Sossusvlei & Deadvlei",desc:"Dawn dune climb and ancient clay pan."},{day:3,title:"Swakopmund coast",desc:"Skeleton Coast views and seafood lunch."},{day:4,title:"Damaraland",desc:"Rock engravings and desert elephant tracking."},{day:5,title:"Etosha National Park",desc:"Full-day game drive between waterholes."},{day:6,title:"Etosha to Windhoek",desc:"Morning drive, farewell lunch, airport drop-off."}] },
  { id:"morocco-imperial", title:"Morocco Imperial Cities & Sahara", countrySlug:"morocco", countryName:"Morocco", days:7, priceUSD:2140, badge:"Popular",
    image:TIMG("1539020140153-e479b8c22e70"),
    description:"Casablanca to Marrakech via Fes and Chefchaouen, finishing with a camel trek into the Erg Chebbi dunes.",
    highlights:["Fes medina with local guide","Chefchaouen blue streets","Camel trek & Berber camp night","Marrakech souks and gardens"],
    itinerary:[{day:1,title:"Casablanca",desc:"Hassan II Mosque and Corniche sunset."},{day:2,title:"Rabat to Chefchaouen",desc:"Blue-washed lanes in the Rif Mountains."},{day:3,title:"Fes",desc:"Tanneries, madrasas and 9,000 alleys."},{day:4,title:"Merzouga dunes",desc:"Camel trek into Erg Chebbi at sunset."},{day:5,title:"Todra Gorges",desc:"Walk the rose-rock canyon."},{day:6,title:"Aït Benhaddou",desc:"UNESCO kasbah village of film fame."},{day:7,title:"Marrakech",desc:"Jemaa el-Fnaa finale and souk time."}] },
  { id:"greece-isles", title:"Greek Isles: Athens to Santorini", countrySlug:"greece", countryName:"Greece", days:7, priceUSD:2590, badge:"Best seller",
    image:TIMG("1613395877344-13d4a8e0d49e"),
    description:"Acropolis mornings, island ferries and caldera sunsets — the Aegean the slow, delicious way.",
    highlights:["Acropolis fast-track entry","Santorini caldera catamaran cruise","Naxos village food tour","Sunset in Oia, without the crush"],
    itinerary:[{day:1,title:"Athens",desc:"Plaka stroll and Acropolis at golden hour."},{day:2,title:"Athens to Naxos",desc:"Ferry hop; beach swim and taverna night."},{day:3,title:"Naxos villages",desc:"Mountain villages and cheese-making visit."},{day:4,title:"To Santorini",desc:"Caldera arrival and Oia sunset."},{day:5,title:"Catamaran cruise",desc:"Hot springs, snorkeling and onboard lunch."},{day:6,title:"Santorini free day",desc:"Cliff walks and winery tasting."},{day:7,title:"Fly home via Athens",desc:"Farewell coffee in Plaka."}] },
  { id:"iceland-ring", title:"Iceland Ring Road Highlights", countrySlug:"iceland", countryName:"Iceland", days:6, priceUSD:2790, badge:"New",
    image:TIMG("1504893524553-b855bce32c67"),
    description:"Waterfalls, black beaches and glacier lagoons along Iceland's legendary south and east coasts.",
    highlights:["Golden Circle with Gullfoss & Geysir","Walk behind Seljalandsfoss","Jökulsárlón iceberg lagoon","Northern lights hunt (seasonal)"],
    itinerary:[{day:1,title:"Reykjavík & Golden Circle",desc:"Þingvellir, Geysir and Gullfoss."},{day:2,title:"South coast waterfalls",desc:"Seljalandsfoss and Skógafoss."},{day:3,title:"Reynisfjara black beach",desc:"Basalt columns and beach walk."},{day:4,title:"Glacier lagoon",desc:"Jökulsárlón and Diamond Beach."},{day:5,title:"East fjords",desc:"Fishing villages and waterfall hikes."},{day:6,title:"Return to Reykjavík",desc:"Blue Lagoon soak before departure."}] },
  { id:"japan-essence", title:"Japan Essence: Tokyo to Kyoto", countrySlug:"japan", countryName:"Japan", days:8, priceUSD:3350, badge:"Chef's pick",
    image:TIMG("1493976040374-85c8e12f0c0e"),
    description:"Bullet trains, bamboo groves and tea houses — a first Japan journey done properly, at human speed.",
    highlights:["Shibuya & Asakusa with local guide","Mt Fuji lake day trip","Kyoto shrines and bamboo grove","Tea ceremony with a Kyoto master"],
    itinerary:[{day:1,title:"Tokyo",desc:"Shibuya crossing and izakaya dinner."},{day:2,title:"Old Tokyo",desc:"Asakusa temple and sumo morning practice."},{day:3,title:"Mt Fuji lakes",desc:"Lake Kawaguchi and onsen overnight."},{day:4,title:"Bullet train to Kyoto",desc:"Bento lunch at 285 km/h."},{day:5,title:"Kyoto east",desc:"Fushimi Inari at dawn, Gion walk."},{day:6,title:"Arashiyama",desc:"Bamboo grove and river boat."},{day:7,title:"Tea ceremony & Nara",desc:"Master-led ceremony; bowing deer."},{day:8,title:"Departure",desc:"Last matcha soft-serve, then home."}] },
  { id:"peru-ancient", title:"Peru Ancient Andes Explorer", countrySlug:"peru", countryName:"Peru", days:6, priceUSD:2490, badge:"Best seller",
    image:TIMG("1526392060635-9d6019884377"),
    description:"Lima's kitchens, Cusco's stones and Machu Picchu at sunrise gate-opening — the Andes in six perfect days.",
    highlights:["Lima ceviche food tour","Cusco & Sacred Valley markets","Machu Picchu sunrise entry","Andean homestay lunch"],
    itinerary:[{day:1,title:"Lima",desc:"Miraflores cliffs and food tour."},{day:2,title:"Fly to Cusco",desc:"San Blas art quarter and coca tea."},{day:3,title:"Sacred Valley",desc:"Pisac terraces and salt pans."},{day:4,title:"Ollantaytambo to Aguas Calientes",desc:"Train through cloud forest."},{day:5,title:"Machu Picchu sunrise",desc:"Hilltop citadel before the crowds."},{day:6,title:"Cusco departure",desc:"Last alpaca market run."}] }
];
window.tourById = (id) => window.TOURS.find((t) => t.id === id);
