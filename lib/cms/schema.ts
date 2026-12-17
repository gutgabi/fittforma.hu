import { area, defineSection, focus, image, items, lines, markdown, text, toggle, type SectionDef } from '@/lib/cms/fields';

/**
 * A weboldal szerkeszthető szekciói. Az alapértékek a weboldal eredeti szövegei és képei:
 * amíg az admin felületen valamit át nem írnak, az oldal pontosan így jelenik meg.
 * Új szekció felvételéhez: itt leírni a mezőit, és az oldalon getSection()-nel kiolvasni.
 */

export interface PageDef {
  id: string;
  label: string;
  path: string;
  group: 'oldalak' | 'kozos' | 'jogi';
}

export const pages: PageDef[] = [
  { id: 'home', label: 'Főoldal', path: '/', group: 'oldalak' },
  { id: 'rolam', label: 'Rólam', path: '/rolam', group: 'oldalak' },
  { id: 'csoportos', label: 'Csoportos edzések', path: '/csoportos-edzesek', group: 'oldalak' },
  { id: 'online', label: 'Online és LIVE tornák', path: '/online-tornak', group: 'oldalak' },
  { id: 'videotar', label: 'Videótár', path: '/videotar', group: 'oldalak' },
  { id: 'kapcsolat', label: 'Kapcsolat', path: '/kapcsolat', group: 'oldalak' },
  { id: 'kozos', label: 'Lábléc és elérhetőségek', path: '/kapcsolat', group: 'kozos' },
  { id: 'aszf', label: 'ÁSZF', path: '/aszf', group: 'jogi' },
  { id: 'adatvedelem', label: 'Adatkezelési tájékoztató', path: '/adatvedelem', group: 'jogi' },
  { id: 'impresszum', label: 'Impresszum', path: '/impresszum', group: 'jogi' }
];

/* ================================================================== */
/* Közös: elérhetőségek és lábléc                                      */
/* ================================================================== */

export const contactInfo = defineSection({
  id: 'kozos.elerhetosegek',
  page: 'kozos',
  title: 'Elérhetőségek',
  anchor: 'lablec',
  description: 'Az e-mail cím és a telefonszám a láblécben, a Kapcsolat oldalon és a főoldal kapcsolati kártyáin is ez lesz.',
  fields: {
    email: text('E-mail cím', 'veledegyutt@gutgabi.hu'),
    phone: text('Telefonszám', '+36 70 942 4443')
  }
});

export const footer = defineSection({
  id: 'kozos.lablec',
  page: 'kozos',
  title: 'Lábléc',
  anchor: 'lablec',
  fields: {
    tagline: text('Szlogen a logó alatt', 'Neked, Rólad, Érted szól.'),
    col1Title: text('1. oszlop címe', 'FittForma'),
    col2Title: text('2. oszlop címe', 'Gut Gabi'),
    newsTitle: text('Hírlevél oszlop címe', 'Csatlakozz a közösséghez'),
    copyright: text('Szerzői jogi sor (az évszám elé automatikusan kerül)', 'Gut Gabi · FittForma by Gut Gabi'),
    instagram: text('Instagram oldal címe (ha üres, az ikon nem látszik)', ''),
    facebook: text('Facebook oldal címe (ha üres, az ikon nem látszik)', '')
  }
});

/* ================================================================== */
/* Főoldal                                                             */
/* ================================================================== */

export const homeHero = defineSection({
  id: 'home.hero',
  page: 'home',
  title: 'Nyitókép',
  anchor: 'on-demand',
  fields: {
    slide1: image('1. háttérkép', '/assets/images/hero-gabi-ugras-pasztell.jpg'),
    slide1Focus: focus('slide1', '30% 30%', '1. háttérkép fókuszpontja'),
    slide2: image('2. háttérkép', '/assets/images/hero-gabi-2.jpg'),
    slide2Focus: focus('slide2', '72% 25%', '2. háttérkép fókuszpontja'),
    title: text('Nagy cím', 'FittForma'),
    tagline: area('Alcím', 'GutGabi – akinél Te vagy a középpontban, akivel a változás kézzelfogható és szívvel érezhető.'),
    btn1: text('1. gomb (Csoportos edzések)', 'Csoportos edzések'),
    btn2: text('2. gomb (Online tornák)', 'Online és LIVE tornák'),
    link1: text('1. szöveges link (Videótár)', 'BELÉPÉS A VIDEÓTÁRBA'),
    link2: text('2. szöveges link (Online tornák)', 'TORNÁZZ VELEM ÉLŐBEN VAGY ONLINE →')
  }
});

export const homeMission = defineSection({
  id: 'home.kuldetes',
  page: 'home',
  title: 'Küldetésem és hitvallásom',
  anchor: 'kuldetes',
  fields: {
    eyebrow: text('Felső kis cím', 'Gut Gabi, akinél Te vagy a középpontban'),
    title: text('Cím', 'Küldetésem és hitvallásom'),
    lead: area(
      'Bevezető',
      'Coachként, trénerként és egészségfejlesztő sportoktatóként fontosnak tartom, hogy segítsek azoknak, akik úgy érzik, elérkezett az idő a testi-lelki változásra, személyiségük fejlesztésére, mert szeretnének egészségtudatos, minőségi életet élni.'
    ),
    paragraphs: lines('Bekezdések', [
      'Hiszem, hogy mindannyiunkban ott van a változás lehetősége, és hogy kellő odafigyeléssel, tudatossággal és támogatással rengeteget tehetünk saját boldogságunkért és jóllétünkért.'
    ]),
    highlight: area('Kiemelt zárómondat', 'Nem változtathatunk azon, ami már megtörtént, de hatásunk van arra, ami most jön.'),
    image: image('Kép', '/assets/images/gabi-kozosseg.jpg'),
    cta: text('Link szövege', 'Ismerj meg!')
  }
});

export const homeQuote = defineSection({
  id: 'home.idezet',
  page: 'home',
  title: 'Motivációs idézet (kép)',
  anchor: 'motivacio',
  fields: {
    image: image('Idézet képe', '/assets/images/ff-motivacio-idezet-pasztell.jpg'),
    alt: area(
      'A képen lévő idézet szövege (felolvasóknak, keresőknek)',
      '„Az ember gyakran mondja, hogy a motiváció nem tart sokáig. Nos, a fürdés sem, ezért kell naponta megmártózni benne.” – Zig Ziglar'
    )
  }
});

export const homeShowcase = defineSection({
  id: 'home.mozgasformak',
  page: 'home',
  title: 'Így mozoghatsz velünk',
  anchor: 'mozgasformak',
  fields: {
    label: text('Felső kis cím', 'Sport és közösség'),
    name: text('Cím', 'Így mozoghatsz velünk'),
    intro: area(
      'Bevezető',
      'Mozgás, ami testileg és lelkileg is feltölt: személyesen a régióban, élőben online, vagy a Videótárban, amikor neked jó. Kortól és edzettségi szinttől függetlenül. Válaszd ki, melyik forma illik hozzád.'
    ),
    imageMain: image('Nagy kép', '/assets/images/videotar-hero-kanape.jpg'),
    imageSmall: image('Kis kerek kép', '/assets/images/showcase-aerobik-csoport.jpg'),
    cta: text('Gomb szövege', 'Időpontok és jelentkezés'),
    cards: items(
      'Kártyák',
      'Kártya',
      { title: text('Cím', ''), text: area('Szöveg', ''), forWhom: area('Kinek szól', '') },
      [
        {
          title: 'Csoportos edzések',
          text: 'Csoportos alakformáló edzések személyesen, közösségben, ahol az energiák összeadódnak.',
          forWhom: 'Ha a közös energia és a személyes találkozás visz előre.'
        },
        {
          title: 'Online és LIVE tornák',
          text: 'Zárt online közösség, heti két élő LIVE edzéssel, a hónapban bármikor visszatornázható felvételekkel.',
          forWhom: 'Ha otthonról, a saját időbeosztásod szerint mozognál.'
        },
        {
          title: 'Videótár',
          text: 'A korábbi edzések felvételei kategóriák és időtartam szerint, bármikor visszanézhetően.',
          forWhom: 'Ha a saját időbeosztásodban mozognál.'
        },
        {
          title: 'Táborok, rendezvények, élmények',
          text: 'Fitt Forma Táborok, Aerobik Maraton, TanyaTorna, tematikus tornák és évzáró gála.',
          forWhom: 'Ha élményekre és feltöltődésre vágysz.'
        }
      ],
      { fixed: true, help: 'A kártyák sorrendje és linkje rögzített (Csoportos edzések, Online tornák, Videótár, Rendezvények).' }
    )
  }
});

export const homeMoveCards = defineSection({
  id: 'home.lehetosegek',
  page: 'home',
  title: 'Mozgási lehetőségek',
  anchor: 'mozgasi-lehetosegek',
  fields: {
    pill: text('Felső címke', 'NEKED, ÉRTED, RÓLAD SZÓL!'),
    title: text('Cím 1. sora', 'Mozgási'),
    titleEm: text('Cím 2. sora (dőlt)', 'lehetőségek.'),
    sub: area(
      'Leírás',
      'Válaszd a személyes közösségi élményt a településeken, tornázz velünk élőben a zárt Facebook-csoportban, vagy indítsd el a korábbi edzések felvételeit az online Videótárban!'
    ),
    allLink: text('Link szövege', 'TELJES ÓRAREND MEGTEKINTÉSE'),
    cards: items(
      'Képes kártyák',
      'Kártya',
      { image: image('Kép', ''), title: text('Cím', ''), text: area('Szöveg', ''), cta: text('Gomb szövege', '') },
      [
        { image: '/assets/images/csoportos-tornashow.jpg', title: 'Csoportos edzések', text: 'Személyesen, közösségben, ahol az energiák összeadódnak', cta: 'Részletek' },
        { image: '/assets/images/ff-online-3.jpg', title: 'Online és LIVE tornák', text: 'Heti két élő edzés, bármikor visszatornázható felvételekkel', cta: 'Csatlakozom' },
        { image: '/assets/images/devices-oval-pasztell.jpg', title: 'Videótár', text: 'Edzések bárhol, bármikor, a saját időbeosztásodban', cta: 'Megnézem' },
        { image: '/assets/images/taborok-tengerpart.jpg', title: 'Táborok, rendezvények, élmények', text: 'Közös élmények, táborok, maratonok, tematikus tornák és gálák', cta: 'Részletek' }
      ],
      { fixed: true, help: 'A kártyák sorrendje és linkje rögzített.' }
    )
  }
});

export const homeCommunity = defineSection({
  id: 'home.kozosseg',
  page: 'home',
  title: 'A FittForma Közösség',
  anchor: 'kozosseg',
  fields: {
    image: image('Kép', '/assets/images/kozosseg-csillagugras.jpg'),
    title: text('Cím', 'A FittForma Közösség'),
    paragraphs: lines('Bekezdések', [
      'Mi itt, a Homokhátságon és online egy olyan élettel teli, összetartó közösség lettünk, amit a mozgás szeretete, az egymásra való odafigyelés, az energiák, az egymás iránt érzett tisztelet és szeretet kovácsolt össze. Arra törekszünk, hogy támogató légkörben, személyre szabott élményt adjunk a testednek és a lelkednek egyaránt.',
      'Megéltünk együtt számtalan rendezvényt, Aerobikmaratonokat, 90 perces élő mixes alakformáló tornákat, Évzáró Gálákat, Tökös-, Karneváli- és Valentin-napi tornákat, táborokat — 2020-ban pedig megalapítottuk a [**Gut Gabi Sportegyesületet (GGSE)**](/csoportos-edzesek#sportegyesulet) és a **Fitt Forma Iskolát** is.'
    ]),
    cta: text('Link szövege', 'TOVÁBB OLVASOM')
  }
});

export const homeVideotar = defineSection({
  id: 'home.videotar',
  page: 'home',
  title: 'Videótár Ajánló',
  anchor: 'online-hed',
  fields: {
    eyebrow: text('Felső kis cím', 'AKTÍV ELŐFIZETŐK SZÁMÁRA'),
    heading: text('Cím', 'Videótár Ajánló'),
    image: image('Ovális kép', '/assets/images/devices-oval-pasztell.jpg'),
    list: lines(
      'Felsorolás',
      [
        'A FittForma Online Videótár lehetőség mindazoknak, akiknek fontos a mozgás, de munka vagy család mellett otthonról, saját időbeosztásban szeretnének tornázni',
        'A zárt Facebook-csoportban megtartott élő edzések felvételei rendszerezve, kategóriák szerint kereshetően érhetők el',
        'A 15–20 perces bemelegítő és expressz óráktól a 30 perces kardión át a 45–60 perces teljes alakformáló tornákig minden megtalálható',
        'Alakformáló, Kardio, Mini, Stretching, Step és Tabata edzéskategóriák egy helyen',
        'Nézd vissza a felvételeket zökkenőmentesen telefonon, tableten vagy laptopon — bárhol és bármikor'
      ],
      'Listaelem'
    ),
    cta: text('Link szövege', 'VIDEÓTÁR BEMUTATÁSA & BELÉPÉS')
  }
});

export const homeEvents = defineSection({
  id: 'home.programok',
  page: 'home',
  title: 'Aktuális programok és rendezvények',
  anchor: 'aktualis-programok',
  description: 'A szekció alapból rejtve van a főoldalon. A lenti kapcsolóval bármikor megjeleníthető, majd a Publikálás gombbal élesíthető.',
  fields: {
    visible: toggle(
      'Megjelenítés a főoldalon',
      false,
      'Ha ki van kapcsolva, ez a szekció nem látszik a főoldalon. Bekapcsolás után az előnézetben azonnal ellenőrizheted, majd a Publikálás gombbal teheted láthatóvá.'
    ),
    pill: text('Felső címke', 'FELEJTHETETLEN KÖZÖS PILLANATOK'),
    title: text('Cím 1. sora', 'Aktuális programok'),
    titleEm: text('Cím 2. sora (dőlt)', 'és rendezvények.'),
    sub: area(
      'Leírás',
      'Éjszakai alakformáló torna, Aerobik maraton, FittForma TanyaTorna, Évzáró Gála, Karnevál és FittForma Táborok — mert a közös élményekből áll össze az Élet!'
    ),
    allLink: text('Link szövege', 'ÖSSZES RENDEZVÉNY MEGTEKINTÉSE'),
    cards: items(
      'Rendezvénykártyák',
      'Kártya',
      { image: image('Kép', ''), badge: text('Címke a képen', ''), title: text('Cím', ''), desc: area('Leírás', ''), cta: text('Link szövege', '') },
      [
        {
          image: '/assets/images/ff-event-suncity.jpg',
          badge: '01 · TÁBOROK',
          title: 'Fitt Forma Táborok',
          desc: 'Csodálatos környezet, alakformáló tornák, stretching és regenerálás, motivációs és életmód-tanácsadás, fergeteges buli és teljes testi-lelki feltöltődés.',
          cta: 'TÁBOROK RÉSZLETEI'
        },
        {
          image: '/assets/images/ff-rolam-kep1.jpg',
          badge: '02 · NAGYRENDEZVÉNYEK',
          title: 'Aerobik Maraton & TanyaTorna',
          desc: 'Hagyományteremtő sportrendezvényeink a Dél-alföldi régióban: Éjszakai alakformáló torna, Aerobik maraton, FittForma TanyaTorna a közösség erejével.',
          cta: 'RENDEZVÉNYEK MEGTEKINTÉSE'
        },
        {
          image: '/assets/images/ff-event-9t7a0016.jpg',
          badge: '03 · TEMATIKUS HETEK & GÁLA',
          title: 'Évzáró Gála & Ünnepi Tornák',
          desc: 'Valentin hét, FittForma Karnevál, NyusziTornák, Születésnapi hetek, TÖKös Tornák, MikulásTornák és ünnepi Díjátadó Gála egész évben.',
          cta: 'RENDEZVÉNYEK'
        }
      ],
      { help: 'Kártyát hozzáadhatsz vagy törölhetsz; mindegyik a rendezvénynaptárra mutat.' }
    )
  }
});

export const homeTestimonials = defineSection({
  id: 'home.velemenyek',
  page: 'home',
  title: 'Vélemények',
  anchor: 'velemenyek',
  fields: {
    eyebrow: text('Felső kis cím', 'Vélemények'),
    title: text('Cím', 'Akik már velünk tornáznak'),
    items: items(
      'Vélemények',
      'Vélemény',
      { name: text('Név', ''), meta: text('Település / tornatípus', ''), quote: area('Vélemény szövege', '') },
      [
        {
          name: 'Farkasné Bózsó Anita',
          meta: 'Ásotthalom · csoportos torna',
          quote:
            '2018 őszén Ásotthalmon találkoztam Gabival először. Nem sok idő kellett, hogy megváltozzon az életem, fontos lett számomra a mozgás. Gabi egy csupaszív, kedves, megértő ember, aki a hatalmas tudásával tanít, erőt ad, motivál és feltölt.'
        },
        {
          name: 'Masáné Engi Erika',
          meta: 'Mórahalom · online torna',
          quote:
            'Imádtam a szombati tornákat Mórahalmon és most az online tornákat is annyira várom, mint kislány koromban az estimesét. Minden alkalommal érzem az energiáját, mosolyog, bátorít, húz magával — testileg, lelkileg és mentálisan is feltölt.'
        },
        {
          name: 'Sánta Gizella',
          meta: 'FittForma közösség',
          quote:
            'Mit jelent Gut Gabi? Nekem mindent… Önmagamra találást, hitet magamban, a ‚meg tudtam csinálni’ felszabadító, jó érzését. Hálás vagyok, hogy ismerhetem, hogy szerethetem, na és hogy a tornájára járhatok.'
        },
        {
          name: 'Sziládi Dalma Linda',
          meta: 'Pusztamérges · online LIVE',
          quote:
            '2019-ben elindultam arra a bizonyos első órára, ami számomra azóta is felejthetetlen élmény marad. Hit. Erő. Szeretet. Odaadás. Mosoly. Küzdelem. Akarat. Biztatás. Megcsináltam érzés. Biztonság. Önbizalom. ÉLET – amit ezek a tornák számomra adnak!'
        },
        {
          name: 'Németh Zsófia',
          meta: 'Ásotthalom, Zákányszék',
          quote:
            'Olyan jó közösség jött össze, ami eleve építő hatású számomra. Gut Gabi folyamatosan mosolyog, motivál, biztat, támogat, érdeklődik mások iránt, figyelmes. Egy energiabomba, aki mindenkit igyekszik magával húzni!'
        },
        {
          name: 'Makra Éva',
          meta: 'Zákányszék · sportcsarnok',
          quote:
            'Régóta arra vágytam, hogy a mi kis falunkban is legyen valami jó kis intenzív torna. Jött Gabi, majd a művelődési házat kinőve átszárnyaltunk a sportcsarnokba. Amit kapunk Gabitól, fantasztikus a testünknek és ugyanúgy a lelkünknek.'
        }
      ]
    )
  }
});

export const homeJoin = defineSection({
  id: 'home.csatlakozz',
  page: 'home',
  title: 'Csatlakozz hozzánk (képes sáv)',
  anchor: 'join-online',
  fields: {
    image: image('Kép', '/assets/images/ff-rajtad-mulik.jpg'),
    alt: area(
      'A képen lévő szöveg (felolvasóknak, keresőknek)',
      'Rajtad múlik, hogyan indul a reggeled! Kínkeservesen, tíz szundi lenyomása után, vagy izgatottan pattansz ki az ágyból, és kíváncsian várod, hogy mit hoz a mai nap? – Gut Gabi'
    ),
    heading: text('Cím', 'Csatlakozz hozzánk'),
    btn1: text('1. gomb (Videótár)', 'Belépés a Videótárba'),
    btn2: text('2. gomb (Kapcsolat)', 'Kapcsolatfelvétel →')
  }
});

export const homeContactCards = defineSection({
  id: 'home.kapcsolat',
  page: 'home',
  title: 'Kapcsolati kártyák',
  anchor: 'kapcsolat-elozetes',
  description: 'Az e-mail cím és a telefonszám a „Lábléc és elérhetőségek” résznél módosítható.',
  fields: {
    c1Eyebrow: text('1. kártya: kis cím', 'E-MAIL ELÉRHETŐSÉG'),
    c1Title: text('1. kártya: cím', 'Írj nekünk bátran'),
    c1Note: area('1. kártya: megjegyzés', 'Kérdezz az edzésekről, a videótárról vagy a sportegyesületről!'),
    c2Eyebrow: text('2. kártya: kis cím', 'TELEFONSZÁM'),
    c2Title: text('2. kártya: cím', 'Közvetlen kapcsolat'),
    c2Note: area('2. kártya: megjegyzés', 'Hétköznapokon érdeklődés és információ a csoportos és online órákról.'),
    c3Eyebrow: text('3. kártya: kis cím', 'ONLINE LIVE & VIDEÓTÁR'),
    c3Title: text('3. kártya: cím', 'Fitt Forma LIVE Torna'),
    c3Line: text('3. kártya: kiemelt sor', 'Heti 2 élő edzés a zárt Facebook-csoportban'),
    c3Note: area('3. kártya: megjegyzés', 'Zárt Facebook-csoportban, visszanézhető felvételekkel a Videótárban.')
  }
});

export const homeClub = defineSection({
  id: 'home.egyesulet',
  page: 'home',
  title: 'Sportegyesület sáv',
  anchor: 'sportegyesulet-sav',
  fields: {
    logo: image('Logó', '/assets/images/ggse-logo-kek.jpg'),
    eyebrow: text('Felső kis cím', 'Gut Gabi Sportegyesület · GGSE'),
    title: text('Cím', 'Közösség, ami összetart'),
    text: area('Szöveg', 'A 2020-ban alapított egyesület közösségi, sport- és pályázati programjai, VIP rendezvények és tagi kedvezmények.'),
    btn: text('Gomb szövege', 'Megnézem →')
  }
});

/* ================================================================== */
/* Közös építőelemek az aloldalakhoz                                    */
/* ================================================================== */

function heroFields(d: { eyebrow: string; title: string; lead: string; image: string; focus: string; buttons: [string, string] }) {
  return {
    image: image('Háttérkép', d.image),
    focus: focus('image', d.focus),
    eyebrow: text('Felső kis cím', d.eyebrow),
    title: text('Cím', d.title),
    lead: area('Alcím', d.lead),
    btn1: text('1. gomb', d.buttons[0]),
    btn2: text('2. gomb', d.buttons[1])
  };
}

/* ================================================================== */
/* Rólam                                                               */
/* ================================================================== */

export const aboutHero = defineSection({
  id: 'rolam.hero',
  page: 'rolam',
  title: 'Nyitókép',
  anchor: 'nyito',
  fields: {
    image: image('Háttérkép', '/assets/images/gabi-rolam-hero-pasztell.jpg'),
    focus: focus('image', '72% 30%'),
    eyebrow: text('Felső kis cím', 'Coach, tréner és egészségfejlesztő sportoktató'),
    title: text('Cím', 'Rólam'),
    lead: area('Alcím', '„Nem változtathatunk azon, ami már megtörtént, de hatásunk van arra, ami most jön.”')
  }
});

export const aboutWho = defineSection({
  id: 'rolam.kivagyok',
  page: 'rolam',
  title: 'Ki vagyok én?',
  anchor: 'ki-vagyok',
  description: 'Az oldalon a bevezető látszik, a bekezdések a „Tovább olvasom” gombra kattintva nyílnak meg.',
  fields: {
    eyebrow: text('Felső kis cím', 'Rólam'),
    title: text('Cím', 'Ki vagyok én?'),
    lead: area(
      'Bevezető',
      'Egy olyan nő vagyok, aki szereti az életet, és hisz abban, hogy igazán jól érezni magunkat a bőrünkben az egyik legnagyobb érték. Szeretek mosolyogni, egészségesen élni, tanulni, tanítani, értéket teremteni és élményeket adni. Szenvedélyem a mozgás, a fejlődés és az emberek támogatása.'
    ),
    paragraphs: lines('Bekezdések (a felugró ablakban)', [
      'Gyermekkorom óta a mozgás az életem szerves része. Főiskolás éveim alatt kezdtem el csoportos aerobikórákat tartani. A mozgás adta szabadság és a mozgás öröme minden élethelyzetben, bármilyen körülmények között lendületet és mérhetetlen erőt adott, kitartásra és önfegyelemre nevelt.',
      'Dolgoztam tanítóként, csoportvezetőként, edzőként, trénerként és coachként. Voltam alkalmazott és felsővezető is.',
      'Az én életemben is voltak nehéz időszakok, valamint felhőtlenül boldog, sikeres periódusok, mint sok más ember életében. Ami azonban mindig állandó volt, akár jó, akár nehéz időszakot éltem meg, az a sport, a mozgás.',
      'Mára kemény és kitartó munkával jutottam el oda, hogy azzal foglalkozhatok, ami az egyik legnagyobb örömöt jelenti számomra: az emberek fejlesztésével, támogatásával és életminőségük javításával.',
      'Coachingmunkám, mentor-élményprogramjaim, tréningjeim és képzéseim mellett csoportos edzéseket, valamint online tornákat is tartok.',
      'Hiszem, hogy testileg, lelkileg és szellemileg akkor lehetünk igazán fitt formában, ha az önmagunkra való odafigyelés szerves részét képezi a mozgás is.',
      'Azon dolgozom, hogy tapasztalataimat, megszerzett tudásomat, lelkesedésemet és pozitív életszemléletemet másoknak is átadhassam, megkönnyítve és gazdagítva ezzel az életüket.',
      'Célom, hogy coachingprogramjaimmal az életminőség javítására, edzéseimmel pedig a rendszeres sportolásra és a mozgás örömének megélésére ösztönözzem az embereket.'
    ]),
    image: image('Kép', '/assets/images/gabi-ki-vagyok.jpg'),
    cta: text('Link szövege', 'Ismerd meg az edzéseimet')
  }
});

export const aboutMission = defineSection({
  id: 'rolam.kuldetesem',
  page: 'rolam',
  title: 'Mi a küldetésem?',
  anchor: 'kuldetesem',
  description: 'Az oldalon a bevezető látszik, a többi a „Tovább olvasom” gombra kattintva nyílik meg.',
  fields: {
    eyebrow: text('Felső kis cím', 'Küldetésem'),
    title: text('Cím', 'Mi a küldetésem?'),
    lead: area(
      'Bevezető',
      'Coachként, trénerként és egészségfejlesztőként fontosnak tartom, hogy segítsek azoknak, akik úgy érzik, elérkezett az idő a testi-lelki változásra, személyiségük fejlesztésére, mert szeretnének egészségtudatos, minőségi életet élni.'
    ),
    paragraphs: lines('Bekezdések a lista előtt', [
      'Nem változtathatunk azon, ami már megtörtént, de hatásunk van arra, ami most jön.',
      'Lehetsz 30, 40, 50 éves vagy idősebb. Lehetsz férfi vagy nő. Tanulhatsz egyetemen, dolgozhatsz három műszakban vagy éppen napi négy órában. Nevelhetsz négy gyermeket, vezetheted a háztartást, megoldhatod a hol gyakrabban, hol ritkábban felmerülő problémákat. Élhetsz szerény körülmények között vagy jólétben.',
      'Nem ez a lényeg.',
      'A lényeg az, hogy tudatos, minőségi életet teremthetsz magadnak, ha:'
    ]),
    list: lines(
      'Felsorolás',
      [
        'figyelsz önmagadra,',
        'a mozgás rendszeres része az életednek,',
        'időt és energiát fordítasz a fejlődésedre,',
        'pozitív gondolatokkal töltöd fel a lelkedet és az elmédet,',
        'teret adsz az örömnek, az élményeknek és az önmagaddal töltött minőségi időnek.'
      ],
      'Listaelem'
    ),
    closing: lines('Bekezdések a lista után', [
      'Én így élek. Ezért érzem hitelesnek magam abban, hogy neked is segítsek ezen az úton.',
      'Mert az énidő neked is jár. Ahogyan a fejlődés, a boldogság, a lelki egyensúly és az élményekkel teli élet is.',
      'Gyere, tegyél azért, hogy jól legyél! Én itt vagyok és segítek neked.'
    ]),
    image: image('Kép', '/assets/images/gabi-kuldetesem.jpg'),
    cta: text('Link szövege', 'Írj nekem')
  }
});

export const aboutCommunity = defineSection({
  id: 'rolam.kozosseg',
  page: 'rolam',
  title: 'Nem csak edzés. Életérzés.',
  anchor: 'kozosseg',
  description: 'Az oldalon a bevezető látszik, a többi a „Tovább olvasom” gombra kattintva nyílik meg.',
  fields: {
    eyebrow: text('Felső kis cím', 'FittForma közösség'),
    title: text('Cím', 'Nem csak edzés. Életérzés.'),
    lead: area('Bevezető', 'Az elmúlt években több településen, hetente több alkalommal, egyre többen éltük és éljük meg együtt a mozgás örömét.'),
    paragraphs: lines('Bekezdések a lista előtt', [
      'A FittForma közösségünk egy erős vár, egy szeretetteljes, biztonságot adó közeg mindannyiunk számára.',
      'Mérhetetlen boldogság számomra, hogy ennyien csatlakoztatok, hogy ennyien érzitek, értitek és átélitek azt a rengeteg energiát és szeretetet, amit a közösséghez tartozás, a mozgás öröme és az egymásra való odafigyelés ad.',
      'Számtalan fantasztikus élményt éltünk meg együtt:'
    ]),
    list: lines(
      'Felsorolás',
      [
        'aerobikmaratonokat,',
        'fergeteges, élő mixes, 90 perces alakformáló tornákat,',
        'fantasztikus évzáró gálákat,',
        'tökös, karneváli és Valentin-napi tornákat,',
        'élményekben gazdag hazai és külföldi táborokat,',
        'közös rendezvényeket és felejthetetlen pillanatokat.'
      ],
      'Listaelem'
    ),
    closing: lines('Bekezdések a lista után', [
      'Táboroztunk, könnyeztünk, nevettünk, bizseregtünk, és megannyi libabőrös pillanatot éltünk át együtt.',
      '2020-ban megalapítottuk a Gut Gabi Sportegyesületet is, tovább erősítve közösségünk erejét és az összetartozás érzését.',
      'A FittForma ma már sokkal több, mint egy edzés. Egy közösség, egy életérzés, egy olyan hely, ahol önmagad lehetsz, feltöltődhetsz, fejlődhetsz, és ahol jó érzés tartozni valahová.',
      'Sok-sok fantasztikus élmény, rendezvény, közös énidő és libabőrös pillanat vár még ránk, amelyeket együtt fogunk megélni.'
    ]),
    image: image('Kép', '/assets/images/gabi-eleterzes.jpg'),
    cta: text('Link szövege', 'Gut Gabi Sportegyesület')
  }
});

export const aboutClosing = defineSection({
  id: 'rolam.zaras',
  page: 'rolam',
  title: 'Záró idézet',
  anchor: 'zaras',
  fields: {
    quote: area('Idézet', 'Szóval húzd ki a hátad, legyen szép a tartásod, mosolyogj, és igen, legyél magadra ma is nagyon BÜSZKE!'),
    sub: text('Alatta kis szöveg', 'FittForma – Neked, Rólad, Érted szól.'),
    btn: text('Gomb szövege', 'Gyere, tornázz velem')
  }
});

export const aboutGallery = defineSection({
  id: 'rolam.galeria',
  page: 'rolam',
  title: 'Képgaléria',
  anchor: 'galeria',
  description: 'A záró idézet alatti képek. Kattintásra nagyban is megnyílnak. Ha a cím üres, a galéria cím nélkül jelenik meg.',
  fields: {
    eyebrow: text('Felső kis cím (nem kötelező)', ''),
    title: text('Cím (nem kötelező)', 'Bármi is az álmod, tegyél érte és váltsd valóra!'),
    images: items(
      'Képek',
      'Kép',
      { image: image('Kép', ''), alt: text('Rövid leírás (felolvasóknak, keresőknek)', '') },
      [
        { image: '/assets/images/rolam-galeria/galeria-01.jpg', alt: 'Gut Gabi a fitneszversenyen – képkollázs' },
        { image: '/assets/images/rolam-galeria/galeria-02.jpg', alt: 'Gut Gabi a verseny előtt' },
        { image: '/assets/images/rolam-galeria/galeria-03.jpg', alt: 'Versenyzők a színpadon' },
        { image: '/assets/images/rolam-galeria/galeria-04.jpg', alt: 'Gut Gabi a színpadon' },
        { image: '/assets/images/rolam-galeria/galeria-05.jpg', alt: 'Köszönöm! – képkollázs a versenyről' },
        { image: '/assets/images/rolam-galeria/galeria-06.jpg', alt: 'Versenyzők a színpadon' },
        { image: '/assets/images/rolam-galeria/galeria-07.jpg', alt: 'Gut Gabi az oklevéllel és a kupával' },
        { image: '/assets/images/rolam-galeria/galeria-08.jpg', alt: 'Gut Gabi az éremmel' },
        { image: '/assets/images/rolam-galeria/galeria-09.jpg', alt: 'Versenyzők a színpadon' }
      ],
      { help: 'Képet hozzáadhatsz, törölhetsz vagy átrendezhetsz. Álló és fekvő képek is jól mutatnak.' }
    )
  }
});

/* ================================================================== */
/* Csoportos edzések                                                   */
/* ================================================================== */

export const groupHero = defineSection({
  id: 'csoportos.hero',
  page: 'csoportos',
  title: 'Nyitókép',
  anchor: 'nyito',
  fields: heroFields({
    image: '/assets/images/csoportos-hero-tornashow.jpg',
    focus: '50% 62%',
    eyebrow: 'FittForma – Csoportos edzések',
    title: 'Neked, Rólad, Érted szól.',
    lead: 'Csoportos alakformáló edzések, ahol az energiák összeadódnak.',
    buttons: ['Ahol még találkozhatunk', 'Gut Gabi Sportegyesület']
  })
});

export const groupIntro = defineSection({
  id: 'csoportos.bemutato',
  page: 'csoportos',
  title: 'Bemutatkozás',
  anchor: 'bemutato',
  fields: {
    eyebrow: text('Felső kis cím', 'FittForma – Csoportos edzések'),
    title: text('Cím', 'Mozgás, ami testileg és lelkileg is feltölt'),
    lead: area('Bevezető', 'A csoportos edzéseken feltöltődsz, gondolataid megtisztulnak, derűssé válsz.'),
    paragraphs: lines('Bekezdések', [
      'Teljes testes alakformáló órák, amelyeket kortól és edzettségi szinttől függetlenül bárki követhet, jó hangulatban, támogató közösségben.'
    ]),
    image: image('Kép', '/assets/images/csoportos-hero-step.jpg'),
    cta: text('Link szövege', 'Érdeklődöm')
  }
});

export const groupQuote = defineSection({
  id: 'csoportos.idezet',
  page: 'csoportos',
  title: 'Idézet (kép)',
  anchor: 'idezet',
  fields: {
    image: image('Idézet képe', '/assets/images/idezet-tedd-amit-tudsz.jpg'),
    alt: area('A képen lévő idézet szövege', '„Tedd, amit tudsz, ott, ahol vagy, azzal, amid van!”')
  }
});

export const groupEvents = defineSection({
  id: 'csoportos.rendezvenyek',
  page: 'csoportos',
  title: 'Rendezvénynaptár',
  anchor: 'rendezvenynaptar',
  fields: {
    eyebrow: text('Felső kis cím', 'FittForma – Nem csak edzés. Életérzés.'),
    title: text('Cím', 'Ahol még találkozhatunk'),
    lead: area(
      'Leírás',
      'Éjszakai alakformáló torna, Aerobik maraton, FittForma TanyaTorna, Évzáró Gála, Karnevál és FittForma Táborok — mert a közös élményekből áll össze az Élet!'
    ),
    subtitle: text('Alcím', 'FittForma rendezvénynaptár – 2027'),
    events: items(
      'Rendezvények',
      'Rendezvény',
      { date: text('Időpont', ''), title: text('Megnevezés', ''), place: text('Helyszín', ''), text: area('Leírás (nem kötelező)', '') },
      [],
      { help: 'Ha nincs rendezvény felvéve, a „Feltöltés alatt” doboz látszik.' }
    ),
    soonTitle: text('„Feltöltés alatt” doboz címe', 'Feltöltés alatt…'),
    soonText: area('„Feltöltés alatt” doboz szövege', 'Hamarosan itt találod a 2027-es rendezvények időpontjait.')
  }
});

export const groupClub = defineSection({
  id: 'csoportos.egyesulet',
  page: 'csoportos',
  title: 'Gut Gabi Sportegyesület',
  anchor: 'sportegyesulet',
  fields: {
    eyebrow: text('Felső kis cím', 'Gut Gabi Sportegyesület (GGSE)'),
    title: text('Cím', 'Közösség, ami összetart'),
    lead: area(
      'Bevezető',
      '2020-ban alapítottuk meg a Gut Gabi Sportegyesületet (GGSE), hogy értéket teremtő közösségi élményeket hozzunk létre a Homokhátságon.'
    ),
    paragraphs: lines('Bekezdések', [
      'A 2020-ban alapított egyesület célja a rendszeres sportolás szokássá alakítása, a prevenció és az összetartó közösségépítés a Homokhátságon. Egyesületi tagként VIP rendezvényeken, közösségi és pályázati sportprogramokon is részt vehetsz.'
    ]),
    list: lines(
      'Felsorolás',
      ['VIP rendezvények egyesületi tagoknak', 'Közösségi és pályázati sportprogramok', 'Sportolási és prevenciós programok a régióban'],
      'Listaelem'
    ),
    image: image('Kép', '/assets/images/ff-event-9t7a0016.jpg')
  }
});

export const groupJoin = defineSection({
  id: 'csoportos.csatlakozas',
  page: 'csoportos',
  title: 'Légy az egyesület tagja',
  anchor: 'csatlakozas',
  fields: {
    eyebrow: text('Felső kis cím', 'Csatlakozás'),
    title: text('Cím', 'Légy az egyesület tagja'),
    paragraphs: lines('Bekezdések', [
      'A FittForma ma már sokkal több, mint egy edzés. Egy közösség, egy életérzés, egy olyan hely, ahol önmagad lehetsz, feltöltődhetsz, fejlődhetsz, és ahol jó érzés tartozni valahová.'
    ]),
    cardTitle: text('Doboz: cím', 'Csatlakoznál?'),
    price: text('Doboz: ár', '12 000 Ft'),
    priceNote: text('Doboz: ár alatti szöveg', 'éves egyesületi tagsági díj'),
    cardText: area('Doboz: szöveg', 'Jelezd a szándékod, és felvesszük veled a kapcsolatot a tagság részleteivel.'),
    btn: text('Doboz: gomb', 'Jelentkezem tagnak')
  }
});

/* ================================================================== */
/* Online és LIVE tornák                                               */
/* ================================================================== */

export const onlineHero = defineSection({
  id: 'online.hero',
  page: 'online',
  title: 'Nyitókép',
  anchor: 'nyito',
  fields: heroFields({
    image: '/assets/images/ff-online-3.jpg',
    focus: '52% 55%',
    eyebrow: 'FittForma – Online és LIVE tornák',
    title: 'Mert bizony online is működik. Nem is akárhogy!',
    lead: 'A mozgás adta jó érzések, az energia, a lendület és a jókedv online is érezhető és élvezhető.',
    buttons: ['Csatlakozom', 'Videótár']
  })
});

export const onlineIntro = defineSection({
  id: 'online.bemutato',
  page: 'online',
  title: 'Együtt tornázunk',
  anchor: 'bemutato',
  fields: {
    eyebrow: text('Felső kis cím', 'Online közösség'),
    title: text('Cím', 'Együtt tornázunk, élőben és visszanézve'),
    lead: area('Bevezető', 'A mozgás adta jó érzések, az energia, a lendület és a jókedv online is érezhető és élvezhető.'),
    paragraphs: lines('Bekezdések', [
      'Egy zárt online közösségben tornázunk együtt, ahol heti két alkalommal élő, LIVE edzést is tartok. Az edzések az adott hónapban bármikor, korlátlan alkalommal visszatornázhatók, így mindenki a saját életviteléhez és időbeosztásához igazíthatja a mozgást.',
      'Az élő edzések a „Gut Gabi ONLINE Fitt Forma LIVE” zárt Facebook-csoportban zajlanak. A korábbi edzések felvételei a FittForma Videótárban várnak.'
    ]),
    image: image('Kép', '/assets/images/devices-oval-pasztell.jpg'),
    cta: text('Link szövege', 'Csatlakozom az online közösséghez')
  }
});

export const onlineForWhom = defineSection({
  id: 'online.kinek',
  page: 'online',
  title: 'Kinek szól?',
  anchor: 'neked-szol',
  fields: {
    eyebrow: text('Felső kis cím', 'Bárhol, bármikor, együtt'),
    title: text('Cím', 'Neked szólnak az online tornák, ha…'),
    list: lines(
      'Kártyák',
      [
        'A heti csoportos edzések mellett szeretnél még többet mozogni.',
        'Nem tudod megoldani, hogy személyesen eljuss a csoportos edzésekre.',
        'A gyerekek mellett könnyebben tudsz otthon időt szakítani a mozgásra.',
        'Szívesen tornáznál napközben, kora reggel vagy éppen késő este, amikor végre van időd magadra.',
        'Szeretnél időt spórolni.',
        'Kényelmes, rugalmas megoldást keresel a rendszeres mozgásra.',
        'Szeretnél egy olyan online közösséghez tartozni, amelynek energiája téged is felráz, motivál és jókedvre derít.'
      ],
      'Kártya'
    )
  }
});

export const onlineQuote = defineSection({
  id: 'online.idezet',
  page: 'online',
  title: 'Idézet (kép)',
  anchor: 'idezet',
  fields: {
    image: image('Idézet képe', '/assets/images/idezet-mlk.jpg'),
    alt: area(
      'A képen lévő idézet szövege',
      '„Ha nem tudsz repülni, fuss! Ha nem tudsz futni, sétálj! Ha nem tudsz sétálni, akkor mássz! De csinálj bármit, muszáj haladnod előre!” – Martin Luther King'
    )
  }
});

export const onlineCommunity = defineSection({
  id: 'online.kozosseg',
  page: 'online',
  title: 'Az online közösség ereje',
  anchor: 'online-kozosseg',
  fields: {
    eyebrow: text('Felső kis cím', 'Több mint mozgás'),
    title: text('Cím', 'Az online közösség ereje'),
    lead: area(
      'Bevezető',
      'Az online közösséghez való tartozásnak is óriási ereje van. Hiszen mi nem csupán együtt mozgunk, hanem erőt, motivációt, lendületet és inspirációt is adunk egymásnak.'
    ),
    paragraphs: lines('Bekezdések', [
      'Színt, fényt és élményeket viszünk egymás mindennapjaiba, miközben újabb és újabb célok születnek, amelyek megvalósításában is támogatjuk egymást.',
      'Együtt örülünk a sikereinknek, együtt ünnepeljük az apró és nagy eredményeket, biztatjuk egymást, és erőt merítünk egymás kitartásából.',
      'Közös élményekkel, online rendezvényekkel és programokkal tesszük még színesebbé a mindennapjainkat.',
      'A távolság nem akadálya annak, hogy egy összetartó, szeretetteljes, inspiráló közösséghez tartozzunk, amelyben jó megélni az együtt mozgás és az együtt fejlődés örömét.'
    ]),
    image: image('Kép', '/assets/images/gabi-online-kozosseg-3.jpg')
  }
});

export const onlineJoin = defineSection({
  id: 'online.csatlakozas',
  page: 'online',
  title: 'Így csatlakozhatsz',
  anchor: 'tagsag',
  description: 'A havidíj összege a tagsági díj beállításából jön.',
  fields: {
    eyebrow: text('Felső kis cím', 'LIVE torna és Videótár'),
    title: text('Cím', 'Így csatlakozhatsz'),
    paragraphs: lines('Bekezdések', [
      'Heti 2 élő edzés a zárt Facebook-csoportban.',
      'A korábbi edzések felvételei a FittForma Videótárban: kategória és időtartam szerint kereshetően, kedvencekbe menthetően, telefonon, tableten és laptopon.'
    ]),
    list: lines(
      'Felsorolás',
      [
        'Edzéstípusok: alakformáló edzések, zsírégető edzések, kardióedzések, step edzések, tabata, minitornák és stretching',
        'A 15–20 perces eszközös blokkoktól a 60 perces teljes órákig',
        'A tagság havonta automatikusan megújul, bármikor lemondható'
      ],
      'Listaelem'
    ),
    cardNote: text('Doboz: ár alatti szöveg', 'havonta · LIVE torna + korlátlan Videótár'),
    btn: text('Doboz: gomb', 'Csatlakozom')
  }
});

export const onlineClosing = defineSection({
  id: 'online.zaras',
  page: 'online',
  title: 'Záró sáv',
  anchor: 'zaras',
  fields: {
    quote: area('Idézet', 'Bárhol, bármikor, együtt.'),
    sub: text('Alatta kis szöveg', 'FittForma – Nem csak edzés. Életérzés.'),
    btn: text('Gomb szövege', 'Csatlakozom')
  }
});

/* ================================================================== */
/* Videótár                                                            */
/* ================================================================== */

export const vtHero = defineSection({
  id: 'videotar.hero',
  page: 'videotar',
  title: 'Nyitókép',
  anchor: 'nyito',
  fields: heroFields({
    image: '/assets/images/videotar-hero-hasizom.jpg',
    focus: '64% 50%',
    eyebrow: 'Online edzésvideótár',
    title: 'FittForma Videótár',
    lead: 'Az élő edzések felvételei rendszerezve, bárhol és bármikor visszanézhetően – telefonon, tableten vagy laptopon, a saját időbeosztásodban.',
    buttons: ['Csatlakozom', 'Belépés a Videótárba']
  })
});

export const vtSteps = defineSection({
  id: 'videotar.lepesek',
  page: 'videotar',
  title: 'Hogyan működik?',
  anchor: 'hogyan-mukodik',
  fields: {
    eyebrow: text('Felső kis cím', 'Egyszerű és átlátható'),
    title: text('Cím', 'Hogyan működik?'),
    lead: area('Leírás', 'Az élő edzések továbbra is a zárt Facebook-csoportban zajlanak, a felvételek pedig itt várnak rád, aktív tagsággal.'),
    steps: items(
      'Lépések',
      'Lépés',
      { title: text('Cím', ''), text: area('Szöveg', '') },
      [
        { title: 'Regisztrálj', text: 'Hozd létre a saját FittForma fiókodat néhány kattintással. Ezzel éred el a zárt videótárfelületet.' },
        { title: 'Aktiváld a tagságodat', text: 'Fizesd ki bankkártyával a havi tagságot. A teljes, folyamatosan bővülő edzésarchívum azonnal megnyílik.' },
        { title: 'Válogass és tornázz', text: 'Keress kategória és időtartam szerint, mentsd el a kedvenceidet, és tornázz bárhol, bármikor.' }
      ]
    )
  }
});

export const vtPreview = defineSection({
  id: 'videotar.bepillantas',
  page: 'videotar',
  title: 'Bepillantás',
  anchor: 'bepillantas',
  description: 'A videók előnézete automatikusan a Videótár valódi videóiból készül.',
  fields: {
    eyebrow: text('Felső kis cím', 'Bepillantás'),
    title: text('Cím', 'Így néz ki a Videótár'),
    lead: area('Leírás', 'Keresés, kategóriák, időtartam szerinti szűrés és kedvencek.'),
    count: text('Videók száma mondat ({db} helyére kerül a szám)', 'Már {db} edzésvideó vár rád.'),
    empty: text('Ha még nincs videó', 'Az első felvételek hamarosan felkerülnek.')
  }
});

export const vtCategories = defineSection({
  id: 'videotar.kategoriak',
  page: 'videotar',
  title: 'Edzéskategóriák',
  anchor: 'kategoriak',
  fields: {
    eyebrow: text('Felső kis cím', 'Változatos programok minden napra'),
    title: text('Cím', 'Edzéskategóriák'),
    cats: items(
      'Kategóriák',
      'Kategória',
      { image: image('Kép', ''), name: text('Név', ''), length: text('Időtartam címke', ''), text: area('Leírás', '') },
      [
        { image: '/assets/images/hero-gabi-1.jpg', name: 'Alakformáló', length: '30–60 perces órák', text: 'Teljes testes feszesítő és tónusfokozó edzések saját testsúllyal, kézisúlyzóval vagy gumiszalaggal.' },
        { image: '/assets/images/hero-gabi-2.jpg', name: 'Kardio', length: '30–50 perces órák', text: 'Pulzusemelő, aerob és intenzív órák az állóképességért és a hatékony kalóriaégetésért.' },
        { image: '/assets/images/gabi-workout-2.jpg', name: 'Mini', length: 'rövid edzések', text: 'Rövidebb, mini edzések azokra a napokra, amikor kevés az időd.' },
        { image: '/assets/images/gabi-stretching.jpg', name: 'Stretching', length: 'nyújtás és mobilitás', text: 'Nyújtó, lazító és mobilitást javító órák a rugalmasságért és a jó tartásért.' },
        { image: '/assets/images/gabi-bemutatkozas.jpg', name: 'Step', length: 'step aerobik', text: 'Lendületes step aerobik órák, koreográfiával és jó zenékkel.' },
        { image: '/assets/images/gabi-tabata.jpg', name: 'Tabata', length: 'intervallum edzések', text: 'Tabata és intervallumos edzések: rövid, intenzív szakaszok pihenőkkel váltakozva.' }
      ]
    )
  }
});

export const vtBenefits = defineSection({
  id: 'videotar.elonyok',
  page: 'videotar',
  title: 'Miért éri meg csatlakozni?',
  anchor: 'elonyok',
  fields: {
    image: image('Kép', '/assets/images/devices-oval-pasztell.jpg'),
    eyebrow: text('Felső kis cím', 'Miért éri meg csatlakozni?'),
    title: text('Cím', 'Élő közösség + archívum'),
    items: items(
      'Előnyök',
      'Előny',
      { title: text('Cím', ''), text: area('Szöveg', '') },
      [
        { title: 'Soha nem maradsz le egy edzésről sem', text: 'Az élő órák után a felvételek rendszerezve, kereshetően kerülnek fel.' },
        { title: 'Rendszerezett videótár', text: 'Nem kell a Facebook-hírfolyamban keresgélned: kategória és időtartam szerint szűrhetsz.' },
        { title: 'Kedvencek mentése', text: 'Saját listát állíthatsz össze a legjobban bevált edzéseidből.' },
        { title: 'Minden eszközön', text: 'Telefonon, tableten, laptopon vagy okostévére tükrözve is kényelmesen követheted.' }
      ]
    )
  }
});

export const vtJoin = defineSection({
  id: 'videotar.csatlakozas',
  page: 'videotar',
  title: 'Csatlakozz (tagság)',
  anchor: 'csatlakozas',
  description: 'A havidíj összege a tagsági díj beállításából jön.',
  fields: {
    eyebrow: text('Felső kis cím', 'Heti 2× élő edzés + korlátlan Videótár'),
    title: text('Cím', 'Csatlakozz a FittForma online közösséghez'),
    lead: area(
      'Leírás',
      'Heti 2 élő edzés a zárt Facebook-csoportban, a felvételek pedig bármikor itt a Videótárban. A tagság havonta megújul, és bármikor lemondható.'
    ),
    per: text('Ár alatti szöveg', 'havonta'),
    btn: text('Gomb', 'Csatlakozom'),
    login: text('Belépés link', 'Már tag vagyok – belépés →')
  }
});

/* ================================================================== */
/* Kapcsolat                                                           */
/* ================================================================== */

export const contactHero = defineSection({
  id: 'kapcsolat.hero',
  page: 'kapcsolat',
  title: 'Nyitókép',
  anchor: 'nyito',
  fields: {
    image: image('Háttérkép', '/assets/images/hero-gabi-ugras-pasztell.jpg'),
    focus: focus('image', '30% 30%'),
    eyebrow: text('Felső kis cím', 'Jelentkezés · érdeklődés · kapcsolatfelvétel'),
    title: text('Cím', 'Kapcsolat'),
    lead: area('Alcím', 'Kérdezz bátran: csoportos edzésekről, online tornákról, rendezvényekről vagy a sportegyesületről.')
  }
});

export const contactBox = defineSection({
  id: 'kapcsolat.doboz',
  page: 'kapcsolat',
  title: 'Elérhetőségek doboz',
  anchor: 'elerhetosegek',
  description: 'Az e-mail cím és a telefonszám a „Lábléc és elérhetőségek” résznél módosítható.',
  fields: {
    title: text('Cím', 'Elérhetőségek'),
    note: area('Kiegészítő szöveg (nem kötelező)', '')
  }
});

/* ================================================================== */
/* Jogi oldalak                                                        */
/* ================================================================== */

const legalHelp = 'Formázás: „## ” kezdetű sor = címsor, „- ” kezdetű sor = listaelem, üres sor = új bekezdés. Amíg a szövegben [KITÖLTENDŐ] szerepel, az oldalon figyelmeztetés látszik.';

export const legalTerms = defineSection({
  id: 'jogi.aszf',
  page: 'aszf',
  title: 'Általános Szerződési Feltételek',
  anchor: 'jogi-szoveg',
  fields: {
    title: text('Cím', 'Általános Szerződési Feltételek'),
    updated: text('Hatályos', '[KITÖLTENDŐ]'),
    body: markdown(
      'Szöveg',
      `## 1. Szolgáltató

[KITÖLTENDŐ: az impresszummal egyező adatok]

## 2. A szolgáltatások

- Csoportos tornák helyszíni részvétellel, alkalmanként, előzetes online jelentkezéssel és fizetéssel.
- Online torna havi tagság: élő edzések a zárt Facebook-csoportban és hozzáférés a Videótárhoz.
- Egyéni coaching alkalmak online időpontfoglalással.
- Workshopok, tréningek, képzések, Reziliencia Akadémia, mentorprogram és egyéb programok.

## 3. Regisztráció

A szolgáltatások igénybevételéhez regisztráció szükséges. A felhasználó felel a megadott adatok valódiságáért.

## 4. Árak és fizetés

Az árak bruttó árak, forintban értendők [KITÖLTENDŐ: alanyi adómentesség vagy ÁFA]. A fizetés bankkártyával, a fizetési szolgáltató felületén történik. A számlát e-mailben küldjük.

## 5. Havi tagság

A tagság havonta automatikusan megújul, és a Fiókom oldalon bármikor lemondható. Lemondás esetén a hozzáférés a már kifizetett időszak végéig megmarad. [KITÖLTENDŐ: árváltozás közlésének módja]

## 6. Lemondás és elállás

- Csoportos torna: [KITÖLTENDŐ: lemondási határidő és visszatérítés szabályai]
- Coaching időpont: legalább 24 órával előtte díjmentesen módosítható vagy lemondható. [KITÖLTENDŐ]
- Képzések és programok: [KITÖLTENDŐ]
- Digitális tartalom (Videótár): a felhasználó a fizetés előtt kifejezetten kéri a teljesítés azonnali megkezdését, és tudomásul veszi, hogy ezzel elveszíti a 14 napos elállási jogát.

## 7. Egészségügyi nyilatkozat

Az edzéseken mindenki a saját felelősségére, egészségi állapotának megfelelő terheléssel vesz részt. [KITÖLTENDŐ]

## 8. Panaszkezelés

[KITÖLTENDŐ: panaszkezelés módja, békéltető testület elérhetősége]`,
      legalHelp
    )
  }
});

export const legalPrivacy = defineSection({
  id: 'jogi.adatvedelem',
  page: 'adatvedelem',
  title: 'Adatkezelési tájékoztató',
  anchor: 'jogi-szoveg',
  fields: {
    title: text('Cím', 'Adatkezelési tájékoztató'),
    updated: text('Hatályos', '[KITÖLTENDŐ]'),
    body: markdown('Szöveg', `## Adatkezelő

[KITÖLTENDŐ: név, székhely, adószám], e-mail: veledegyutt@gutgabi.hu, telefon: +36 70 942 4443.

## Milyen adatokat kezelünk és miért?

- **Regisztráció és fiók:** név, e-mail cím, telefonszám, Facebook-név (a zárt csoporthoz). Cél: a szolgáltatás nyújtása. Jogalap: szerződés teljesítése.
- **Jelentkezések és foglalások:** program, időpont, megjegyzés. Cél: a programok szervezése, visszaigazolás és emlékeztető küldése. Jogalap: szerződés teljesítése.
- **Fizetés és számlázás:** fizetés összege, ideje, azonosítója, számlázási adatok. A kártyaadatokat kizárólag a fizetési szolgáltató kezeli, mi nem látjuk. Jogalap: jogi kötelezettség (számviteli törvény).
- **Kapcsolatfelvétel:** név, e-mail, telefon, üzenet. Jogalap: hozzájárulás.
- **Hírlevél:** e-mail cím. Jogalap: hozzájárulás, amely bármikor visszavonható.

## Meddig őrizzük az adatokat?

[KITÖLTENDŐ: fiók törléséig; számlázási adatok a számviteli törvény szerint 8 évig; üzenetek legfeljebb X évig.]

## Adatfeldolgozók

- Supabase Inc. – adatbázis és felhasználókezelés [KITÖLTENDŐ: adatközpont régiója]
- Stripe Payments Europe Ltd. – bankkártyás fizetés
- Resend Inc. – e-mailek küldése
- BunnyWay d.o.o. (Bunny.net) – videók tárolása és lejátszása
- [KITÖLTENDŐ: tárhelyszolgáltató, számlázó szolgáltató]

## Sütik

Az oldal csak a működéshez szükséges sütiket használ (belépés megtartása). Analitikai vagy hirdetési sütit nem használunk; ha ez változik, előtte hozzájárulást kérünk.

## Jogaid

Kérheted az adataidhoz való hozzáférést, azok helyesbítését, törlését, a kezelés korlátozását, valamint tiltakozhatsz a kezelés ellen és kérheted az adathordozhatóságot. Panasszal a Nemzeti Adatvédelmi és Információszabadság Hatósághoz (NAIH) fordulhatsz.`, legalHelp)
  }
});

export const legalImprint = defineSection({
  id: 'jogi.impresszum',
  page: 'impresszum',
  title: 'Impresszum',
  anchor: 'jogi-szoveg',
  fields: {
    title: text('Cím', 'Impresszum'),
    updated: text('Hatályos', '[KITÖLTENDŐ]'),
    body: markdown(
      'Szöveg',
      `## Üzemeltető

- Név / cégnév: [KITÖLTENDŐ]
- Székhely: [KITÖLTENDŐ]
- Adószám: [KITÖLTENDŐ]
- Nyilvántartási szám (cégjegyzék vagy egyéni vállalkozói): [KITÖLTENDŐ]
- E-mail: veledegyutt@gutgabi.hu
- Telefon: +36 70 942 4443

## Tárhelyszolgáltató

- Név: [KITÖLTENDŐ – pl. Vercel Inc. vagy Railway Corp.]
- Cím és elérhetőség: [KITÖLTENDŐ]`,
      legalHelp
    )
  }
});

/** Minden szekció, az admin felület sorrendjében. */
export const allSections: SectionDef[] = [
  homeHero,
  homeMission,
  homeQuote,
  homeShowcase,
  homeMoveCards,
  homeCommunity,
  homeVideotar,
  homeEvents,
  homeTestimonials,
  homeJoin,
  homeContactCards,
  homeClub,
  aboutHero,
  aboutWho,
  aboutMission,
  aboutCommunity,
  aboutClosing,
  aboutGallery,
  groupHero,
  groupIntro,
  groupQuote,
  groupEvents,
  groupClub,
  groupJoin,
  onlineHero,
  onlineIntro,
  onlineForWhom,
  onlineQuote,
  onlineCommunity,
  onlineJoin,
  onlineClosing,
  vtHero,
  vtSteps,
  vtPreview,
  vtCategories,
  vtBenefits,
  vtJoin,
  contactHero,
  contactBox,
  contactInfo,
  footer,
  legalTerms,
  legalPrivacy,
  legalImprint
] as SectionDef[];

export function findSection(id: string): SectionDef | undefined {
  return allSections.find((s) => s.id === id);
}

export function pageOf(section: SectionDef): PageDef | undefined {
  return pages.find((p) => p.id === section.page);
}
