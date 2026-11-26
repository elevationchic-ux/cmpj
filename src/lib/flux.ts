// Flux publics : fil RSS des actualites et agenda iCalendar des evenements.
// Generes a la demande par les routes /actualites.xml et /evenements.ics,
// dans chaque langue. Aucun service tiers, XML ecrit directement.
import { getCollection } from 'astro:content';
import { getActualitesPubliees, getOrganisation, getSite, slugActualite, estPresent } from './contenu';
import { localizeUrl, type Lang } from './i18n';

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

export async function fluxIcs(lang: Lang, origine: string, domaine: string): Promise<string> {
  const entrees = await getCollection('evenements', (e) => e.data.publie === true && langOf(e) === lang);
  const lignes = entrees
    .map((e) => {
      const d = new Date(e.data.date);
      const lendemain = new Date(d.getTime() + 86400000);
      const lien = new URL(localizeUrl('/actualites/', lang), origine).href;
      const description = [e.data.resume, e.data.heure ? `Heure : ${e.data.heure}` : null, e.data.lieu ? `Lieu : ${e.data.lieu}` : null]
        .filter(estPresent)
        .join(' — ');
      return [
        'BEGIN:VEVENT',
        `UID:${echapperIcs(e.id)}-${dateIcs(d)}@${domaine}`,
        `DTSTAMP:${dateIcs(new Date())}T000000Z`,
        `DTSTART;VALUE=DATE:${dateIcs(d)}`,
        `DTEND;VALUE=DATE:${dateIcs(lendemain)}`,
        `SUMMARY:${echapperIcs(e.data.titre)}`,
        description ? `DESCRIPTION:${echapperIcs(description)}` : null,
        `URL:${lien}`,
        'END:VEVENT',
      ]
        .filter(Boolean)
        .join('\r\n');
    })
    .join('\r\n');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CMPJ Regional du Littoral//Site officiel//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    lignes,
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
