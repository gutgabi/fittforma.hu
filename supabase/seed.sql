-- Kezdő tartalom (a lib/seed.ts alapján)

insert into public.programs (slug, pillar, type, title, subtitle, description, image_url, price_huf, price_note, capacity, location, is_online, registration_open, sort) values
  ('alakformalo-torna-zakanyszek', 'sport', 'csoportos_torna', 'FittForma alakformáló torna', 'Minden szerdán 18:00 órától', 'Neked, Rólad, Érted szól. A csoportos edzéseken feltöltődsz, gondolataid megtisztulnak, derűssé válsz.', '/assets/images/fittforma-csoportos-card.jpg', 1500, 'alkalmanként', 40, 'Zákányszék – Művelődési Ház', false, true, 10),
  ('alakformalo-torna-bordany', 'sport', 'csoportos_torna', 'FittForma alakformáló torna', 'Minden csütörtökön 18:00 órától', 'Neked, Rólad, Érted szól. Feszesítő, tónusfokozó alakformáló óra jó hangulatban, támogató közösségben.', '/assets/images/fittforma-csoportos-card.jpg', 1500, 'alkalmanként', 40, 'Bordány – Faluház', false, true, 11),
  ('fitt-forma-live-torna', 'sport', 'online_torna', 'Fitt Forma LIVE torna', 'Heti 2 élő edzés · zárt Facebook-csoport', 'Heti 2 élő edzés a „Gut Gabi ONLINE Fitt Forma LIVE” zárt Facebook-csoportban, és korlátlan visszanézés a FittForma Videótárban. A havi tagsággal mindkettő elérhető.', '/assets/images/fittforma-online-card.jpg', 15000, 'havi tagság, a Videótárral együtt', null, 'Online, zárt Facebook-csoport', true, false, 20),
  ('gut-gabi-sportegyesulet', 'sport', 'sportegyesulet', 'Gut Gabi Sportegyesület (GGSE)', 'Közösség, sport és élmények', 'A 2020-ban alapított egyesület célja a rendszeres sportolás szokássá alakítása, a prevenció és az összetartó közösségépítés a Homokhátságon. Egyesületi tagként VIP rendezvényeken, közösségi és pályázati sportprogramokon is részt vehetsz.', '/assets/images/gabi-kozosseg.jpg', null, null, null, null, false, true, 30),
  ('fitt-forma-taborok', 'sport', 'tabor', 'Fitt Forma Táborok', 'Testi-lelki feltöltődés közösségben', 'Napi több alkalmas alakformáló tornák csodálatos környezetben, stretching és regenerálás, motivációs és életmód-tanácsadás, önfejlesztés, fergeteges esti közösségi programok.', '/assets/images/ff-event-taborok.jpg', null, null, null, null, false, true, 40),
  ('aerobik-maraton', 'sport', 'esemeny', 'Aerobik Maraton & Éjszakai Torna', 'Többórás közös mozgásélmény', 'Fergeteges hangulatú, többórás közös mozgásélmény élő zenével, meglepetés fellépőkkel és tombolával.', '/assets/images/ff-event-suncity.jpg', null, null, null, null, false, true, 50),
  ('fittforma-tanyatorna', 'sport', 'esemeny', 'FittForma TanyaTorna', 'Ásotthalom · szabadtéri családi sportnap', 'Hagyománnyá vált szabadtéri családi és sportrendezvény a Gut Gabi Sportegyesület szervezésében.', '/assets/images/gabi-workout-2.jpg', null, null, null, 'Ásotthalom', false, true, 51),
  ('evzaro-gala', 'sport', 'esemeny', 'Évzáró Aerobik Party & Díjátadó Gála', 'December', 'Közös ünneplés, elismerések átadása és évzáró aerobik party DJ-vel.', '/assets/images/ff-event-9t7a0016.jpg', null, null, null, null, false, true, 52);

-- A heti órarend alkalmai a következő 12 hétre (budapesti idő szerint)
insert into public.sessions (program_id, starts_at, ends_at, location, capacity)
select p.id,
       (d::date + w.t) at time zone 'Europe/Budapest',
       (d::date + w.t + make_interval(mins => w.mins)) at time zone 'Europe/Budapest',
       p.location,
       p.capacity
from (values
  ('alakformalo-torna-zakanyszek', 'sport', 'csoportos_torna', 'FittForma alakformáló torna', 'Minden szerdán 18:00 órától', 'Neked, Rólad, Érted szól. A csoportos edzéseken feltöltődsz, gondolataid megtisztulnak, derűssé válsz.', '/assets/images/fittforma-csoportos-card.jpg', 1500, 'alkalmanként', 40, 'Zákányszék – Művelődési Ház', false, true, 10),
  ('alakformalo-torna-bordany', 'sport', 'csoportos_torna', 'FittForma alakformáló torna', 'Minden csütörtökön 18:00 órától', 'Neked, Rólad, Érted szól. Feszesítő, tónusfokozó alakformáló óra jó hangulatban, támogató közösségben.', '/assets/images/fittforma-csoportos-card.jpg', 1500, 'alkalmanként', 40, 'Bordány – Faluház', false, true, 11),
  ('fitt-forma-live-torna', 3, time '17:30', 60),
  ('fitt-forma-live-torna', 5, time '17:30', 60)
) as w(slug, dow, t, mins)
join public.programs p on p.slug = w.slug
cross join generate_series(current_date, current_date + interval '84 days', interval '1 day') as d
where extract(isodow from d) = w.dow;

insert into public.plans (slug, name, description, price_huf, includes_videos, includes_live, sort) values
  ('havi-tagsag', 'Havi tagság', 'Heti 2 élő edzés a zárt Facebook-csoportban és korlátlan Videótár.', 15000, true, true, 1);

insert into public.coaching_services (slug, title, description, duration_min, price_huf) values
  ('egyeni-coaching', 'Egyéni coaching alkalom',
   'Személyes, egyéni beszélgetés a céljaidról, elakadásaidról és a következő lépéseidről.', 60, null);

insert into public.video_categories (slug, name, description, accent, sort) values
  ('alakformalo', 'Alakformáló', 'Teljes testes alakformáló és tónusfokozó órák.', 'lime', 1),
  ('kardio', 'Kardio', 'Pulzusemelő, aerob, intenzív edzések.', 'turquoise', 2),
  ('mini', 'Mini', 'Rövidebb, mini edzések.', 'lime', 3),
  ('stretching', 'Stretching', 'Nyújtás, stretching és mobilitás.', 'turquoise', 4),
  ('step', 'Step', 'Step és step aerobik edzések.', 'lime', 5),
  ('tabata', 'Tabata', 'Tabata és intervallumos edzések.', 'turquoise', 6);

insert into public.testimonials (author, location, quote, sort) values
  ('Farkasné Bózsó Anita', 'Ásotthalom', '2018 őszén Ásotthalmon találkoztam Gabival először. Attól kezdve rendszeresen járok a tornáira. Nem sok idő kellett, hogy megváltozzon az életem, fontos lett számomra a mozgás.', 1),
  ('Masáné Engi Erika', 'Mórahalom & Online', 'Imádtam a szombati tornákat Mórahalmon és most az online tornákat is annyira várom, mint kislány koromban az estimesét. Testileg, lelkileg és mentálisan is feltölt.', 2),
  ('Sánta Gizella', 'FittForma Közösség', 'Mit jelent Gut Gabi? Nekem mindent… Önmagamra találást, hitet magamban, a „meg tudtam csinálni” felszabadító, jó érzését.', 3),
  ('Németh Zsófia', 'Ásotthalom & Zákányszék', 'Azóta nagyon ritkán hagyok ki tornákat, mert olyan jó közösség jött össze, ami eleve építő hatású számomra. Gabi folyamatosan mosolyog, motivál, biztat, támogat.', 4),
  ('Makra Éva', 'Zákányszék', 'Amit kapunk Gabitól fantasztikus a testünknek, és ugyanúgy a lelkünknek. Ki tudunk lépni a komfortzónánkból, feszegetjük a határainkat.', 5);

-- Az első admin: regisztráció után futtasd, a saját e-mail címeddel
-- update public.profiles set role = 'admin' where email = 'info@gutgabi.hu';
