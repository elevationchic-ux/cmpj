// Index de recherche globale : filieres, actualites et evenements publies,
// dans la langue demandee. Aucun contenu n'est invente : seules les entrees
// reellement publiees par le Centre sont indexees.
import { getCollection } from 'astro:content';
import { getFilieresPubliees, getActualitesPubliees, estPresent, slugActualite } from './contenu';
import type { Lang } from './i18n';

export type TypeResultat = 'formation' | 'actualite' | 'evenement';

export interface ResultatRecherche {
  id: string;
  titre: string;
  extrait: string;
  url: string;
  type: TypeResultat;
}

export async function getResultatsRecherche(lang: Lang): Promise<ResultatRecherche[]> {
  const [filieres, actualites, evenementsBruts] = await Promise.all([
    getFilieresPubliees(lang),
    getActualitesPubliees(lang),
    getCollection('evenements', (e) => e.data.publie === true && (e.data.lang === 'en' ? 'en' : 'fr') === lang),
  ]);

  const resultats: ResultatRecherche[] = [
    ...filieres.map((f) => ({
      id: `f-${f.id}`,
      titre: f.data.titre,
      extrait: estPresent(f.data.resume) ? String(f.data.resume) : '',
      url: `/formations/${f.data.slug ?? f.id}/`,
      type: 'formation' as const,
    })),
    ...actualites.map((a) => ({
      id: `a-${a.id}`,
      titre: a.data.titre,
      extrait: estPresent(a.data.resume) ? String(a.data.resume) : '',
      url: `/actualites/${slugActualite(a.id)}/`,
      type: 'actualite' as const,
    })),
    ...evenementsBruts.map((e) => ({
      id: `e-${e.id}`,
      titre: e.data.titre,
      extrait: estPresent(e.data.resume)
        ? String(e.data.resume)
        : estPresent(e.data.lieu)
          ? String(e.data.lieu)
          : '',
      url: '/actualites/',
      type: 'evenement' as const,
    })),
  ];

  return resultats.sort((a, b) => a.titre.localeCompare(b.titre, lang === 'en' ? 'en' : 'fr'));
}
