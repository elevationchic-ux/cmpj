// Agenda iCalendar des evenements (anglais).
import type { APIRoute } from 'astro';
import { fluxIcs } from '../../lib/flux';

export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL(process.env.PUBLIC_SITE_URL || 'https://cmpj-littoral.cm');
  const origine = base.href;
  return new Response(await fluxIcs('en', origine, base.hostname), {
    headers: { 'content-type': 'text/calendar; charset=utf-8' },
  });
};
