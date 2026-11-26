// Consultation des demandes enregistrees (contact et pre-inscription).
// Reserve a la direction : exige ADMIN_TOKEN en Bearer. Sans token configure,
// la route n'existe pas (404). Le contenu des fichiers reste dans le stockage
// prive ; cette route liste les depots pour le suivi par le secretariat.
import type { APIRoute } from 'astro';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const admin = process.env.ADMIN_TOKEN;
  if (!admin || request.headers.get('authorization') !== `Bearer ${admin}`) {
    return new Response('Not found', { status: 404 });
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return Response.json({ demandes: [], note: 'stockage non configure' });
  }
  const fichier = new URL(request.url).searchParams.get('fichier');
  try {
    const { list, get } = await import('@vercel/blob');
    // Lecture du contenu d'une demande precise : ?fichier=demandes/... .
    // Le nom doit rester dans le dossier prive des demandes.
    if (fichier) {
      if (!fichier.startsWith('demandes/') || fichier.includes('..')) {
        return new Response('Not found', { status: 404 });
      }
      const obj = await get(fichier, { access: 'private' });
      if (!obj || !obj.stream) return new Response('Not found', { status: 404 });
      return new Response(obj.stream, {
        headers: { 'content-type': 'application/json; charset=utf-8' },
      });
    }
    const r = await list({ prefix: 'demandes/', limit: 200 });
    return Response.json({
      demandes: r.blobs.map((b) => ({
        nom: b.pathname,
        taille: b.size,
        le: b.uploadedAt,
      })),
    });
  } catch {
    return Response.json({ erreur: 'lecture impossible' }, { status: 502 });
  }
};
