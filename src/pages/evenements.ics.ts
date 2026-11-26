// Agenda iCalendar des evenements (francais). S'abonne depuis Google Agenda,
// Outlook ou l'application Calendrier du telephone.
import type { APIRoute } from 'astro';
import { fluxIcs } from '../lib/flux';

export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL(process.env.PUBLIC_SITE_URL || 'https://cmpj-littoral.cm');
  const origine = base.href;
  return new Response(await fluxIcs('fr', origine, base.hostname), {
    headers: { 'content-type': 'text/calendar; charset=utf-8' },
  });
};
