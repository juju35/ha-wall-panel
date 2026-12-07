// ── What a device is, by its name: light fixtures, appliances on a plug, EV charger states ──
// Copied from ha-light-card src/light-card/core.js (LC_KIND_ICONS), src/shared/light.js (fixture names), ha-power-device-card src/shared/power-device.js (kind names), src/power-device-card/core.js (PD_KIND_ICONS), ha-ev-charger-card src/shared/ev-charger.js (states, integrations, names, EV_NOT_EV) — the repos stay independent: keep it in step by hand, never import across repos.
// Wrapped in its own scope, so its names never meet the card's. Left out of the duplication check: copies, by design.
/* jscpd:ignore-start */
const WP_KINDS = (() => {


const LC_KIND_ICONS = {
  bulb: "mdi:lightbulb",
  filament: "mdi:lightbulb-on-outline",
  pendant: "mdi:ceiling-light",
  cluster: "mdi:ceiling-light-multiple",
  chandelier: "mdi:chandelier",
  ceiling: "mdi:ceiling-light",
  floor: "mdi:floor-lamp",
  desk: "mdi:desk-lamp",
  spot: "mdi:outdoor-lamp",
  tree: "mdi:pine-tree",
  garland: "mdi:string-lights",
  strip: "mdi:led-strip-variant",
};

// ── Light ────────────────────────────────────────────────────────────────────
// A light is a `light` entity (its brightness, colour temperature, colour and effects), or a group of them (a light
// group, or `entities`), or a switch driving a lamp. Its fixture — a bulb, a pendant, a chandelier, a floor lamp, a
// garland… — is found from its name, else set with `kind`: it decides the illustration and its room.

// The fixtures, most specific first (a cluster of pendants is not one pendant, a Christmas tree's garland is a tree).
const LC_KIND_NAMES = [
  ["tree", /sapin|christmas|xmas|tree|weihnacht|navidad|natale|kerstboom|choink|árvore|natal|brad|juletr|julgran|елх|ёлк|ялинк|karácsony|strom[cč]|jelk|eglīt|χριστουγ/],
  ["garland", /guirlande|garland|string|fairy|lichterkette|guirnalda|ghirlanda|lichtsnoer|girland|grinalda|ghirland|lyskæde|ljusslinga|гирлянд|гірлянд|fényfüzér|re[tť]az|[rř]et[eě]z|veriga|virtene|γιρλάντ/],
  ["strip", /strip|ruban|bandeau|led.?band|tira|striscia|ledstrip|ta[sś]m|fita|band[aă]|lysbånd|slinga|лент|стрічк|szalag|pásik|pásek|trak|lenta|ταινί|play.?bar/],
  ["chandelier", /lustre|chandelier|kronleuchter|araña|lampadario|kroonluchter|[zż]yrandol|candelabr|lysekrone|ljuskrona|полилей|люстр|csillár|luster|lestenec|lustra|πολυέλαι/],
  ["cluster", /grappe|cluster|trio|triple|suspensions|pendants|pendelleuchten|colgantes|sospensioni|hanglampen/],
  ["pendant", /suspension|pendant|pendel|colgante|sospensione|hanglamp|wisz[aą]c|pendente|suspendat|висящ|подвес|підвіс|függeszt|závesn|viseč|piekar|κρεμαστ/],
  ["ceiling", /plafonnier|ceiling|decke|plafón|techo|plafoniera|plafond|sufit|teto|tavan|loft|tak|таван|потол|стел|mennyezet|strop|griest|οροφ/],
  ["floor", /lampadaire|floor|stehl|de pie|piantana|vloerlamp|pod[lł]og|de pé|lampadar|gulvlampe|golvlampa|лампион|торшер|állólámpa|stojac|stoje[cč]|stāvlamp|δαπέδου/],
  ["desk", /bureau|desk|schreibtisch|escritorio|scrivania|biurk|secretária|birou|skrivebord|skrivbord|бюро|письмен|настільн|íróasztal|stolov|psací|namizn|galda|γραφεί|chevet|bedside|nightstand|nachttisch|mesita|comodino|nachtkast|szafk|cabeceira|noptier|natbord|sängbord|нощн|прикроват|éjjeli|no[cč]n|noč|naktsgald|κομοδίνο|table lamp|lampe de table|tischlampe/],
  ["spot", /spot|garden|jardin|garten|jard[ií]n|giardino|tuin|ogr[oó]d|jardim|gr[aă]din|\bhave\b|trädgård|градин|сад|kert|záhrad|zahrad|vrt|dārz|κήπ|outdoor|extérieur|terrasse|terrace|path|allée|façade|facade/],
  ["filament", /filament|edison|vintage|gl[uü]hfaden|filamento|włókn|glødetråd|glödtråd|нишк|нить|нитк|izzószál|vlákn|nitk|kvēldieg|νήμα/],
];
const LC_KINDS = [...LC_KIND_NAMES.map(([k]) => k), "bulb"];
const LC_HANGING = new Set(["bulb", "filament", "pendant", "cluster", "chandelier", "ceiling"]);
// Where each fixture is drawn.
const LC_ROOM = { tree: "living", garland: "window", strip: "living", chandelier: "dining", cluster: "dining", pendant: "dining", ceiling: "living", floor: "living", desk: "desk", spot: "garden", filament: "dining", bulb: "living" };
const lcKindOf = (text) => LC_KIND_NAMES.find(([, re]) => re.test(String(text || "").toLowerCase()))?.[0] || "bulb";

const PD_KIND_NAMES = [
  ["tree", /christmas.?tree|xmas.?tree|sapin|weihnachtsbaum|tannenbaum|christbaum|[aá]rbol de navidad|albero di natale|kerstboom|choink|[aá]rvore de natal|brad(ul)? de cr|juletr[æe]|julgran|[её]лк|елх|ялинк|јелк|jelka|kar[aá]csonyfa|strom[čc]ek|stromeček|egl[iī]t|χριστουγεννιάτικ/],
  ["radiator", /radiat|convecteur|convector|chauffage|(?<!water.?|pool.?|aquarium.?|immersion.?)heater|heizk[oö]rper|heizl[uü]fter|bain.?d.?huile|[oö]lradiator|s[eè]che.?serviette|towel|handtuch|toallero|scaldasalviette|toalheiro|radiador|calorifer|grzejnik|kaloryfer|радиатор|радіатор|радијатор|рушникосуш|полотенцесуш|fűtőtest|radiátor|καλοριφέρ|θερμαντ/],
  ["airfryer", /air.?fr[iy]|friteuse|fritteuse|freidora|friggitrice|frytkownic|fritadeira|friteuz|frituregryde|fritös|фритюр|olajsüt|fritéz|cvrtnik|frituras|φριτέζα/],
  ["microwave", /micro.?wave|micro.?ondes?|mikrowell|microondas|microonde|magnetron|mikrofal|microunde|mikrob[øo]lge|mikrov[aå]gs|микровълнов|микроволнов|мікрохвил|микроталас|mikrotalas|mikrohull|mikrovln|mikroval|mikroviļņ|μικροκυμ/],
  ["kettle", /kettle|bouilloire|wasserkocher|hervidor|bollitore|waterkoker|czajnik|chaleira|fierb[aă]tor|elkedel|vattenkokare|чайник|vízforral|kanvica|rychlovarn|grelnik|tējkanna|βραστήρ/],
  ["toaster", /toast|grille.?pain|tostad|tostapane|torradeira|pr[aă]jitor|brødrister|brödrost|тостер|kenyérpirít|hriankova|topinkova|opeka|φρυγανιέρ/],
  ["fridge", /fridge|frigo|r[eé]frig[eé]rat|refrigerator|k[uü]hl|nevera|frigor[ií]f|koelkast|lod[oó]wk|frigider|k[oø]leskab|kylsk[aå]p|хладилник|холодильник|хладњак|hladnjak|hűtő|chladni[cč]k|lednic|hladilnik|ledusskap|ψυγε/],
  ["freezer", /freez|cong[eé]la|gefrier|vriez|zamra[zż]ar|fryse|frys|морозил|фризер|замрзивач|zamrziva|fagyaszt|mrazni[cč]k|mraz[aá]k|zamrzoval|sald[eē]tav|καταψ/],
  ["coffee", /coffee|caf[eé]|espresso|kaffee|koffie|kawa|cafea|kaffe|кафе|кофе|кава|kávé|kávovar|kavni|kafij|καφ/],
  ["water_heater", /^(?!.*(?:heating|central|\boil\b|fioul|\bwood|\bbois|biomass|pellet|\broom\b|\bgas|\bgaz|\bgás|\bpool|piscine|aquarium|kettle|coffee|caf[eé]|kaffee|koffie|espresso|\btea\b|\bthee\b|\btee|pump(?!.*water.?heater)|pompe(?! [aà] chaleur)|dispenser|\btap\b|quooker|combi|kombi|steam|stoom|dampf|\bkook|zirkul|circul)).*(?:water.?heater|hot.?water|warmwasser|chauffe.?eau|cumulus|ballon.{0,4}eau|thermodynamique|immersion|boiler|hei[sß]wasserspeicher|durchlauferhitzer|untertischspeicher|kleinspeicher|calentador de agua|termo.?el[eé]ctrico|scaldabagno|scaldacqua|termoacumulador|esquentador|warmwaterboiler|bojler|podgrzewacz wody|termoplonjor|vandvarmer|varmtvandsbeholder|varmvattenberedare|varmvattenbehållare|бойлер|бојлер|водонагрев|водонагрів|ohřívač vody|ohrievač vody|vízmelegítő|ūdens sildītāj|θερμοσίφων)/],
  ["beer", /beer|bi[eè]re|tireuse|bier|kegerator|perfectdraft|cerveza|birra|piwo|cerveja|\bbere\b|\bøl\b|\böl\b|пиво|sör|pivo|alus|μπύρ/],
  ["dishwasher", /dish.?wash|lave.?vaisselle|sp[uü]lmaschine|lavavajillas|lavastoviglie|vaatwasser|zmywark|lavar loi[cç]a|sp[aă]lat vase|opvask|diskmaskin|съдомиял|посудомо|mosogatóg|umýva[cč]k|myčk|pomivaln|trauku|πλυντήριο πιάτων/],
  ["washer", /wash(ing)?.?machine|washer|lave.?linge|waschmaschine|lavadora|lavatrice|wasmachine|pralk|m[aá]quina de lavar|ma[sș]in[aă] de sp[aă]lat|vaskemaskine|tv[aä]ttmaskin|перал|стирал|пральн|mosógép|práčk|pračk|pralni|veļas|πλυντήριο/],
  ["dryer", /dryer|s[eè]che.?linge|trockner|secadora|asciugatrice|droger|suszark|tumble|usc[aă]tor|tørretumbler|torktumlare|сушил|szárító|sušičk|sušiln|žāvētāj|στεγνωτήρ/],
  ["tools", /\btools?\b|outil|werkzeug|herramient|utensil|gereedschap|narz[eę]dzi|ferrament|unelt|værktøj|verktyg|инструмент|szerszám|náradi|nářadí|orodj|instrument|εργαλ|drill|perceuse|ryobi|makita|dewalt|akku.?lade/],
  ["charger", /phone|t[ée]l[ée]phone|chargeur|charger|ladeger|cargador|caricabatter|oplader|ładowark|carregador|[iî]nc[aă]rc[aă]tor|laddare|зарядн|töltő|nabíja|polnil|lādētāj|φορτιστ|ipad|tablet|iphone|smartphone/],
  ["homelab", /home.?lab|\brack\b|server|serveur|\bnas\b|\bbaie\b|proxmox|servidor|сервер|szerver|serwer|διακομιστ/],
  ["laptop", /laptop|\bportable\b|notebook|macbook|port[aá]til|portatile|ноутбук|лаптоп|laptopa/],
  ["monitor", /monitor|[ée]cran|screen|display|bildschirm|pantalla|schermo|beeldscherm|ekran|ecr[aã]|sk[aæ]rm|монитор|képernyő|obrazovk|zaslon|ekrān|οθόν/],
  ["pc", /\bpc\b|computer|ordinat|desktop|gaming|tower|workstation|rechner|computador|calculator|komputer|компютър|компьютер|комп'ютер|számítógép|počítač|računalnik|dators|υπολογιστ/],
  ["piano", /piano|keyboard|clavier|synth|klavier|teclado|tastiera|pianino|klaver|пиано|фортепиано|zongora|klavír|klavir|klavieres|πιάνο/],
  ["outbuilding", /outbuilding|out.?house|\bshed\b|d[eé]pendance|\blocal\b|\babri\b|cabanon|\bannexe?\b|atelier|workshop|\bgarage\b|studio|pool.?house|gartenhaus|schuppen|werkstatt|nebengeb[aä]ude|poolhaus|caseta|cobertizo|\btaller\b|capanno|casetta|tuinhuis|schuur|werkplaats|poolhuis|altan[ae]|szopa|warsztat|domek|anexo|barrac[aã]o|oficina|magazi[ae]|\banex[aă]?\b|skur|udhus|v[æa]rk?st[eæ]d|f[oö]rr[aå]d|verkstad|uthus|friggebod|сарай|навес|флигел|майстерн|мастерск|работилниц|барака|шупа|радионица|kerti ház|fészer|műhely|melléképület|k[oô]ln[ae]|dieln[ae]|k[uů]ln[ae]|d[ií]ln[ae]|\blopa\b|delavnic|šķūn|darbnīc|αποθήκ|εργαστήρ|παράρτημα/],
  ["multiplug", /multiprise|power.?strip|steckdosenleiste|regleta|ciabatta|stekkerdoos|listwa|extens|prelungitor|stikdåse|grenuttag|разклонител|удлинител|подовжувач|elosztó|predlžova|prodlužova|podalj[sš]ek|pagarinātāj|πολύπριζο/],
];
const PD_KINDS = [...PD_KIND_NAMES.map(([k]) => k), "plug"];
// Where each kind is drawn: the room behind it and the strip it stands on.
const PD_ROOM = {
  water_heater: "laundry",
  radiator: "living",
  airfryer: "kitchen",
  microwave: "kitchen",
  kettle: "kitchen",
  toaster: "kitchen",
  coffee: "kitchen",
  fridge: "kitchen",
  freezer: "kitchen",
  beer: "kitchen",
  dishwasher: "kitchen",
  washer: "laundry",
  dryer: "laundry",
  tools: "garage",
  charger: "desk",
  homelab: "rack",
  laptop: "desk",
  monitor: "desk",
  pc: "desk",
  piano: "living",
  multiplug: "living",
  outbuilding: "garden",
  tree: "living",
  plug: "wall",
};
const pdKindOf = (text) => PD_KIND_NAMES.find(([, re]) => re.test(String(text || "").toLowerCase()))?.[0] || "plug";

const PD_KIND_ICONS = {
  airfryer: "mdi:pot-steam-outline",
  microwave: "mdi:microwave",
  kettle: "mdi:kettle-steam-outline",
  radiator: "mdi:radiator",
  toaster: "mdi:toaster",
  coffee: "mdi:coffee-maker-outline",
  fridge: "mdi:fridge-outline",
  freezer: "mdi:snowflake-thermometer",
  beer: "mdi:beer-outline",
  dishwasher: "mdi:dishwasher",
  washer: "mdi:washing-machine",
  dryer: "mdi:tumble-dryer",
  tools: "mdi:toolbox",
  charger: "mdi:cellphone-charging",
  homelab: "mdi:server-network",
  laptop: "mdi:laptop",
  monitor: "mdi:monitor-multiple",
  pc: "mdi:desktop-tower-monitor",
  piano: "mdi:piano",
  multiplug: "mdi:power-socket-eu",
  plug: "mdi:power-plug-outline",
  outbuilding: "mdi:home-variant-outline",
  tree: "mdi:pine-tree",
  water_heater: "mdi:water-boiler",
};

const EV_STATE_RULES = [
  ["error", /(error|fault|failure|failed|defect|fallo|guasto|ventilat|ventilac)/],
  ["done", /(complete|finish|full|charged|done|termin)/],
  // Before charging: "not_charging", "charging_stopped" are no charge.
  ["waiting", /(^|_)not_charging|charging_(stopped|paused|suspended)|vehicle_connected|vehiculo_conectado|veicolo_collegato|conectada_no_carga/],
  ["charging", /(^|_)(charging|in_progress|laden|ladend|charge_en_cours|en_charge|cargando|in_carica)($|_)/],
  ["idle", /(disconnected|not_connected|no_conectad|unplugged|no_car|no_ev|no_vehicle|awaiting_car(?!_demand)|waiting_for_(car|vehicle)(?!_demand)|esperando_vehiculo|attesa_del_veicolo|ready_for_car|^ready$|available|idle|standby|^off$)/],
  ["waiting", /(connected|plugged|ready|wait|paus|suspend|schedul|preparing|delay|eco|smart|occupied|authori|pending|requesting|reserv)/],
];
const evNorm = (s) =>
  String(s ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
// Normalised state of a raw status, undefined when it is no charger status.
const evStateOf = (raw) => {
  const n = evNorm(raw);
  if (!n || n === "unknown" || n === "unavailable") return undefined;
  return EV_STATE_RULES.find(([, re]) => re.test(n))?.[0];
};

// Integrations known to be EV chargers: their devices are offered first.
const EV_PLATFORMS = [
  "easee", "wallbox", "zaptec", "ohme", "myenergi", "tesla_wall_connector", "go_echarger", "goecharger", "alfen_wallbox",
  "peblar", "ocpp", "keba", "openwb", "evcc_intg", "wallbox_pulsar", "nrgkick", "smartevse", "v2c", "v2c_trydan", "v2c_cloud", "elli", "hypervolt",
  "wattpilot",
];
const EV_NAME = /charger|wallbox|borne|ladestation|evse|easee|zaptec|zappi|ohme|pulsar|go-?e|wall.?connector|alfen|peblar|trydan|v2c|wattpilot|fronius/i;

const EV_NOT_EV = /phone|t[ée]l[ée]phone|handy|usb|laptop|tablet|ipad|watch|montre|toothbrush|brosse|battery.?pack|power.?bank|drill|perceuse/i;

return { lcKindOf, LC_KIND_ICONS, LC_HANGING, pdKindOf, PD_KIND_ICONS, PD_ROOM, evStateOf, EV_PLATFORMS, EV_NAME, EV_NOT_EV };
})();
/* jscpd:ignore-end */
