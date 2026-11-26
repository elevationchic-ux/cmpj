// Fil RSS des actualites (anglais).
import type { APIRoute } from 'astro';
import { fluxRss } from '../../lib/flux';

export const GET: APIRoute = async ({ site }) => {
  const origine = (site ?? new URL(process.env.PUBLIC_SITE_URL || 'https://cmpj-littoral.cm')).href;
  return new Response(await fluxRss('en', origine), {
    headers: { 'content-type': 'application/rss+xml; charset=utf-8' },
  });
};
