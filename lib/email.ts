import 'server-only';
import { env, site } from '@/lib/config';

/**
 * E-mailek a weboldal dizájnjában: krém háttér, FittForma logó, pasztellkék fejléc, lime gomb, kék lábléc.
 * Táblázatos, beágyazott stílusú HTML, hogy a Gmail, az Outlook és az Apple Mail is ugyanígy mutassa.
 */

interface Mail {
  to: string;
  subject: string;
  heading: string;
  lines: string[];
  /** kis felirat a cím fölött (pl. „FittForma Videótár”) */
  eyebrow?: string;
  /** adatok táblázatban (pl. név, e-mail, telefon) */
  details?: [string, string][];
  cta?: { label: string; href: string };
  /** kiemelt, dobozos szöveg (pl. a beküldött üzenet), sortörésekkel */
  quote?: { label: string; text: string };
  /** aláírás a levél végén */
  signature?: string;
  /** a gomb alatti apró szöveg */
  note?: string;
  /** a levél előnézeti szövege a postafiókban */
  preheader?: string;
  replyTo?: string;
}

const C = {
  cream: '#F8F3EA',
  white: '#FFFFFF',
  ink: '#232527',
  inkSoft: '#4A4E54',
  sky: '#89B7C6',
  skyDeep: '#244A73',
  lime: '#C6D07A',
  line: '#E6E1D8'
};

const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "'Mulish', 'Helvetica Neue', Helvetica, Arial, sans-serif";

function escape(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** **félkövér** jelölés a sorokban (a többi szöveg biztonságosan escape-elve) */
function richLine(s: string) {
  return escape(s).replace(/\*\*([^*]+)\*\*/g, `<strong style="color:${C.ink}">$1</strong>`);
}

const baseUrl = () => (site.url || '').replace(/\/$/, '');

async function contact() {
  // Az admin felületen szerkesztett elérhetőségek; ha nem érhető el, a beállított alapértékek.
  try {
    const [{ getSection }, { contactInfo }] = await Promise.all([import('@/lib/cms/store'), import('@/lib/cms/schema')]);
    const c = await getSection(contactInfo);
    return { email: c.email || site.email, phone: c.phone || site.phone };
  } catch {
    return { email: site.email, phone: site.phone };
  }
}

export async function renderEmail(mail: Mail): Promise<string> {
  const url = baseUrl();
  const { email, phone } = await contact();
  const tel = `tel:${phone.replace(/[^+\d]/g, '')}`;

  const paragraphs = mail.lines
    .map((l) => `<p style="margin:0 0 16px;font-family:${SANS};font-size:16px;line-height:1.65;color:${C.inkSoft}">${richLine(l)}</p>`)
    .join('');

  const details = mail.details?.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 22px;border-collapse:collapse;border-top:1px solid ${C.line}">
        ${mail.details
          .map(
            ([k, v]) => `<tr>
              <td style="padding:12px 12px 12px 0;border-bottom:1px solid ${C.line};font-family:${SANS};font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:${C.sky};white-space:nowrap;vertical-align:top;width:130px">${escape(k)}</td>
              <td style="padding:12px 0;border-bottom:1px solid ${C.line};font-family:${SANS};font-size:15px;color:${C.ink};word-break:break-word">${escape(v || '–')}</td>
            </tr>`
          )
          .join('')}
      </table>`
    : '';

  const quote = mail.quote
    ? `<p style="margin:6px 0 8px;font-family:${SANS};font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:${C.sky}">${escape(mail.quote.label)}</p>
       <div style="margin:0 0 22px;padding:16px 18px;background:${C.cream};border-left:4px solid ${C.sky};font-family:${SANS};font-size:15px;line-height:1.6;color:${C.ink};white-space:pre-wrap;word-break:break-word">${escape(mail.quote.text)}</div>`
    : '';

  const signature = mail.signature
    ? `<p style="margin:18px 0 0;font-family:${SERIF};font-size:20px;line-height:1.4;color:${C.ink}">${escape(mail.signature).replace(/\n/g, '<br>')}</p>`
    : '';

  const cta = mail.cta
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:10px 0 6px">
        <tr><td bgcolor="${C.lime}" style="background:${C.lime}">
          <a href="${escape(mail.cta.href)}" style="display:inline-block;padding:16px 30px;font-family:${SANS};font-size:13px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:${C.ink};text-decoration:none">${escape(mail.cta.label)} &rarr;</a>
        </td></tr>
      </table>`
    : '';

  const note = mail.note
    ? `<p style="margin:14px 0 0;font-family:${SANS};font-size:13px;line-height:1.55;color:#8A8F96">${richLine(mail.note)}</p>`
    : '';

  return `<!doctype html>
<html lang="hu">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>${escape(mail.subject)}</title>
<link href="https://fonts.googleapis.com/css2?family=Mulish:wght@400;700;800&display=swap" rel="stylesheet">
</head>
<body style="margin:0;padding:0;background:${C.cream};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${escape(mail.preheader || mail.heading)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${C.cream}" style="background:${C.cream}">
  <tr><td align="center" style="padding:28px 14px 36px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">

      <tr><td align="center" style="padding:0 0 22px">
        <a href="${url}/" style="text-decoration:none">
          <img src="${url}/assets/images/fittforma-header-logo-pasztell.png" width="180" height="60" alt="FittForma by Gut Gabi" style="display:block;border:0;width:180px;height:auto">
        </a>
      </td></tr>

      <tr><td bgcolor="${C.sky}" style="background:${C.sky};padding:34px 36px 30px">
        ${mail.eyebrow ? `<p style="margin:0 0 10px;font-family:${SANS};font-size:11px;font-weight:800;letter-spacing:2.4px;text-transform:uppercase;color:${C.white}">${escape(mail.eyebrow)}</p>` : ''}
        <h1 style="margin:0;font-family:${SERIF};font-weight:400;font-size:32px;line-height:1.18;color:${C.white}">${escape(mail.heading)}</h1>
      </td></tr>

      <tr><td bgcolor="${C.white}" style="background:${C.white};padding:32px 36px 34px;border:1px solid ${C.line};border-top:0">
        ${paragraphs}${details}${quote}${cta}${signature}${note}
      </td></tr>

      <tr><td bgcolor="${C.sky}" style="background:${C.sky};padding:28px 36px 26px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="vertical-align:top">
              <p style="margin:0;font-family:${SANS};font-size:20px;font-weight:800;letter-spacing:1px;color:${C.white}">FITTFORMA <span style="font-family:${SERIF};font-size:15px;font-weight:400;font-style:italic;letter-spacing:0">by Gut Gabi</span></p>
              <p style="margin:8px 0 0;font-family:${SERIF};font-size:16px;color:${C.white}">${escape(site.tagline)}</p>
            </td>
          </tr>
          <tr><td style="padding-top:16px;font-family:${SANS};font-size:13px;line-height:1.7;color:${C.white}">
            <a href="mailto:${escape(email)}" style="color:${C.white};text-decoration:none">${escape(email)}</a><br>
            <a href="${escape(tel)}" style="color:${C.white};text-decoration:none">${escape(phone)}</a><br>
            <a href="${url}/" style="color:${C.white};text-decoration:underline">${escape(url.replace(/^https?:\/\//, ''))}</a>
          </td></tr>
        </table>
      </td></tr>

      <tr><td align="center" style="padding:16px 10px 0;font-family:${SANS};font-size:11px;line-height:1.6;color:#8A8F96">
        © ${new Date().getFullYear()} Gut Gabi · FittForma by Gut Gabi
      </td></tr>

    </table>
  </td></tr>
</table>
</body>
</html>`;
}

/** E-mail küldés a Resend API-n keresztül. Kulcs nélkül csak naplóz (fejlesztéshez). */
export async function sendEmail(mail: Mail): Promise<void> {
  const html = await renderEmail(mail);
  if (!env.resendApiKey) {
    console.info(`[e-mail, nincs RESEND_API_KEY] → ${mail.to}: ${mail.subject}`);
    return;
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.resendApiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.emailFrom,
      to: [mail.to],
      subject: mail.subject,
      html,
      ...(mail.replyTo ? { reply_to: mail.replyTo } : {})
    })
  });
  if (!res.ok) {
    console.error('E-mail küldési hiba', res.status, await res.text());
  }
}

export async function notifyAdmin(subject: string, lines: string[], extra: Partial<Mail> = {}) {
  await sendEmail({ to: env.adminNotifyEmail, subject: `[Weboldal] ${subject}`, heading: subject, eyebrow: 'Belső értesítés', lines, ...extra });
}

/** Regisztráció: köszöntő levél a felhasználónak és belső értesítés az adminnak. */
export async function sendRegistrationEmails(m: { name: string; email: string; phone?: string; createdAt: string }) {
  const url = baseUrl();
  const first = m.name.trim().split(/\s+/).pop() || m.name;
  const when = new Date(m.createdAt).toLocaleString('hu-HU', { timeZone: 'Europe/Budapest', dateStyle: 'long', timeStyle: 'short' });

  const toCustomer = sendEmail({
    to: m.email,
    subject: 'Sikeres regisztráció – FittForma Videótár',
    preheader: 'Örülünk, hogy csatlakoztál! Itt találod a következő lépéseket.',
    eyebrow: 'FittForma Videótár',
    heading: `Kedves ${first}, sikeresen regisztráltál!`,
    lines: [
      'Örülünk, hogy csatlakoztál a FittForma közösséghez! A fiókod elkészült, ezzel az e-mail címmel és a megadott jelszóval tudsz belépni a weboldalon.',
      'A **Videótár** tartalma akkor nyílik meg számodra, amikor a tagsági díj rendezése után engedélyezzük a hozzáférésedet. Erről nem kell külön intézkedned: amint megtörtént, belépés után azonnal látod az összes edzést, motivációt és receptet.',
      'Ha kérdésed van a tagsággal vagy a fizetéssel kapcsolatban, egyszerűen válaszolj erre a levélre, vagy keress minket az alábbi elérhetőségeken.'
    ],
    details: [['Elérhetőség', 'veledegyutt@gutgabi.hu']],
    cta: { label: 'Belépés a Videótárba', href: `${url}/belepes?next=/videotar/edzesek` },
    signature: 'Szeretettel:\nGut Gabi',
    note: 'Ezt a levelet azért kaptad, mert ezzel az e-mail címmel regisztráltak a fittforma.gutgabi.hu oldalon. Ha nem te voltál, kérjük, jelezd nekünk.',
    replyTo: env.adminNotifyEmail
  });

  const toAdmin = notifyAdmin(
    `Új regisztráció: ${m.name}`,
    ['Új felhasználó regisztrált a weboldalon. A Videótár-hozzáférését az admin felületen tudod megadni a **Videótár** kapcsolóval.'],
    {
      preheader: `${m.name} (${m.email}) regisztrált – hozzáférésre vár.`,
      details: [
        ['Név', m.name],
        ['E-mail', m.email],
        ['Telefon', m.phone || ''],
        ['Időpont', when],
        ['Állapot', 'Engedélyre vár']
      ],
      cta: { label: 'Hozzáférés megadása', href: `${url}/admin` },
      replyTo: m.email
    }
  );

  await Promise.allSettled([toCustomer, toAdmin]);
}

/** Kapcsolat űrlap: belső értesítés a kitöltött adatokkal + visszaigazolás a kitöltőnek. */
export async function sendContactEmails(m: { name: string; email: string; phone?: string; topic?: string; message: string }) {
  const url = baseUrl();
  const first = m.name.trim().split(/\s+/).pop() || m.name;
  const when = new Date().toLocaleString('hu-HU', { timeZone: 'Europe/Budapest', dateStyle: 'long', timeStyle: 'short' });

  const toAdmin = notifyAdmin(
    `Új üzenet: ${m.topic || 'kapcsolatfelvétel'}`,
    [`**${m.name}** kitöltötte a Kapcsolat oldal űrlapját. Erre a levélre válaszolva közvetlenül neki írsz.`],
    {
      preheader: `${m.name}: ${m.message.slice(0, 90)}`,
      details: [
        ['Név', m.name],
        ['E-mail', m.email],
        ['Telefon', m.phone || ''],
        ['Téma', m.topic || ''],
        ['Időpont', when]
      ],
      quote: { label: 'Üzenet', text: m.message },
      replyTo: m.email
    }
  );

  const toCustomer = sendEmail({
    to: m.email,
    subject: 'Köszönöm az üzeneted! – FittForma by Gut Gabi',
    preheader: 'Megkaptam az üzenetedet, hamarosan felveszem veled a kapcsolatot.',
    eyebrow: 'Kapcsolatfelvétel',
    heading: `Kedves ${first}, köszönöm, hogy kitöltötted az űrlapot!`,
    lines: [
      'Megkaptam az üzenetedet, **hamarosan felveszem veled a kapcsolatot.**',
      'Addig is nézz körül a weboldalon: csoportos edzések, online LIVE tornák és a FittForma Videótár várnak rád.'
    ],
    quote: { label: 'Az üzeneted', text: m.message },
    signature: 'Szeretettel:\nGut Gabi',
    cta: { label: 'Vissza a weboldalra', href: `${url}/` },
    note: 'Ezt a levelet azért kaptad, mert kitöltötted a kapcsolatfelvételi űrlapot a fittforma.gutgabi.hu oldalon.',
    replyTo: env.adminNotifyEmail
  });

  await Promise.allSettled([toAdmin, toCustomer]);
}
