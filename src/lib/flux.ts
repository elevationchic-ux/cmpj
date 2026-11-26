// Flux publics : fil RSS des actualites et agenda iCalendar des evenements.
// Generes a la demande par les routes /actualites.xml et /evenements.ics,
// dans chaque langue. Aucun service tiers, XML ecrit directement.
import { getCollection } from 'astro:content';
import { getActualitesPubliees, getOrganisation, getSite, slugActualite, estPresent } from './contenu';
import { localizeUrl, t, type Lang } from './i18n';

function echapperXml(valeur: string): string {
  return valeur
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function echapperIcs(valeur: string): string {
  return valeur.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}

const langOf = (e: { data: { lang?: string } }): Lang => (e.data.lang === 'en' ? 'en' : 'fr');

export async function fluxRss(lang: Lang, origine: string): Promise<string> {
  const org = await getOrganisation(lang);
  const site = await getSite(lang);
  const titre = org.denomination_courte ?? 'CMPJ';
  const description = site.description_site ?? '';
  const lienAccueil = new URL(localizeUrl('/', lang), origine).href;
  const langue = lang === 'en' ? 'en' : 'fr';
  const derniere = await getActualitesPubliees(lang);

  const items = derniere
    .map((a) => {
      const lien = new URL(localizeUrl(`/actualites/${slugActualite(a.id)}/`, lang), origine).href;
      const resume = estPresent(a.data.resume) ? String(a.data.resume) : a.data.titre;
      return [
        '    <item>',
        `      <title>${echapperXml(a.data.titre)}</title>`,
        `      <link>${echapperXml(lien)}</link>`,
        `      <guid isPermaLink="true">${echapperXml(lien)}</guid>`,
        `      <pubDate>${a.data.date.toUTCString()}</pubDate>`,
        estPresent(a.data.categorie) ? `      <category>${echapperXml(String(a.data.categorie))}</category>` : null,
        `      <description>${echapperXml(resume)}</description>`,
        '    </item>',
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    '  <channel>',
    `    <title>${echapperXml(titre)}</title>`,
    `    <link>${echapperXml(lienAccueil)}</link>`,
    `    <description>${echapperXml(description)}</description>`,
    `    <language>${langue}</language>`,
    `    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>`,
    items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}

function dateIcs(date: Date): string {
  // Format DATE iCalendar : AAAAMMJJ, sans decalage (jour calendaire publie).
  const a = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const j = String(date.getUTCDate()).padStart(2, '0');
  return `${a}${m}${j}`;
}

// Pliage iCalendar : aucune ligne ne depasse 75 octets. Le decoupage compte
// les octets UTF-8 pour ne jamais scinder un caractere accentue ; la suite
// de ligne commence par une espace (CRLF + espace, retirée a la lecture).
function plierIcs(valeur: string): string {
  const lignes: string[] = [];
  let courante = '';
  let octets = 0;
  for (const caractere of valeur) {
    const n = new TextEncoder().encode(caractere).length;
    if (octets + n > 74 && courante !== '') {
      lignes.push(courante);
      courante = '';
      octets = 0;
    }
    courante += caractere;
    octets += n;
  }
  lignes.push(courante);
  return lignes.join('\r\n ');
}

export async function fluxIcs(lang: Lang, origine: string, domaine: string): Promise<string> {
  const org = await getOrganisation(lang);
  const maintenant = Date.now();
  const entrees = (await getCollection('evenements', (e) => e.data.publie === true && langOf(e) === lang))
    .map((e) => ({ e, date: new Date(e.data.date) }))
    .filter((x) => x.date.getTime() >= maintenant)
    .sort((a, b) => a.date.getTime() - b.date.getTime());
  const calname = org.denomination_courte ?? 'CMPJ';
  const lignes = entrees
    .map(({ e, date: d }) => {
      const lendemain = new Date(d.getTime() + 86400000);
      const lien = new URL(localizeUrl('/actualites/', lang), origine).href;
      const details = [
        estPresent(e.data.heure) ? `${t(lang, 'ev.time')} : ${e.data.heure}` : null,
        estPresent(e.data.lieu) ? `${t(lang, 'ev.place')} : ${e.data.lieu}` : null,
      ].filter(estPresent);
      const description = [e.data.resume, ...details].filter(estPresent).join(' — ');
      const uid = `${e.id.replace(/[^A-Za-z0-9_-]/g, '-')}-${dateIcs(d)}@${domaine}`;
      return [
        'BEGIN:VEVENT',
        `UID:${echapperIcs(uid)}`,
        `DTSTAMP:${dateIcs(new Date())}T000000Z`,
        `DTSTART;VALUE=DATE:${dateIcs(d)}`,
        `DTEND;VALUE=DATE:${dateIcs(lendemain)}`,
        `SUMMARY:${echapperIcs(e.data.titre)}`,
        description ? `DESCRIPTION:${echapperIcs(description)}` : null,
        estPresent(e.data.lieu) ? `LOCATION:${echapperIcs(String(e.data.lieu))}` : null,
        `URL:${lien}`,
        'END:VEVENT',
      ]
        .filter((l): l is string => l !== null)
        .map(plierIcs)
        .join('\r\n');
    })
    .join('\r\n');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CMPJ Regional du Littoral//Site officiel//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${echapperIcs(calname)}`,
    'X-WR-TIMEZONE:Africa/Douala',
    lignes,
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
