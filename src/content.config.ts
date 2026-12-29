// Couche de contenu : tous les textes editables du site vivent dans le dossier contenu/.
// La direction du Centre corrige ces fichiers sans toucher au code.
// Regle absolue : un champ absent, vide ou null n'est jamais affiche au public.
import { defineCollection, z } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { extname } from 'node:path';

// Identifiant de collection dependant de la langue. Le chargeur glob utilise par defaut le
// champ « slug » comme identifiant : avec deux langues publiees, l'entree anglaise ecraserait
// l'entree francaise (meme slug). On prefixe donc l'identifiant par la langue pour que les
// deux coexistent. Le champ « slug » reste inchange et sert toujours a construire l'URL.
function identifiantBilingue({ entry, data }: { entry: string; data: Record<string, any> }): string {
  const tige = entry.replace(/\/+/g, '/').replace(new RegExp(extname(entry) + '$'), '');
  const langue = data.lang === 'en' ? 'en' : 'fr';
  return `${langue}-${tige}`;
}

// Champ de texte optionnel : accepte une chaine, null ou une absence.
const texteLibre = z.string().nullish();
const liste = z.array(z.string()).optional();

// Langue d'une entrée de contenu. Par défaut français ; l'anglais est marqué 'en'.
// Le site est bilingue : chaque page existe dans ses deux langues.
const langue = z.enum(['fr', 'en']).default('fr').optional();

// Un champ boolean de controle permet a la direction d'afficher ou masquer une section
// sans supprimer le texte : true = publie, toute autre valeur = masque.
const publiable = z.boolean().optional();

const organisation = defineCollection({
  loader: file('contenu/organisation.json'),
  schema: z.object({
    lang: langue,
    denomination_courte: texteLibre,
    denomination_officielle: texteLibre,
    categorie: texteLibre,
    tutelle: z
      .object({
        ministere: texteLibre,
        sigle: texteLibre,
        republique: texteLibre,
      })
      .optional(),
    pays: texteLibre,
    adresse: z
      .object({
        rue: texteLibre,
        quartier: texteLibre,
        repere: texteLibre,
        ville: texteLibre,
        region: texteLibre,
        pays: texteLibre,
      })
      .optional(),
    contacts: z
      .object({
        telephones: liste,
        whatsapp: texteLibre,
        email: texteLibre,
      })
      .optional(),
    horaires: texteLibre,
    reseaux: z
      .object({
        facebook: texteLibre,
        instagram: texteLibre,
        linkedin: texteLibre,
        youtube: texteLibre,
        tiktok: texteLibre,
      })
      .optional(),
    coordinatees_gps: z
      .object({ latitude: z.number().nullish(), longitude: z.number().nullish() })
      .optional(),
  }),
});

const site = defineCollection({
  loader: file('contenu/site.json'),
  schema: z.object({
    lang: langue,
    titre_accueil: texteLibre,
    description_site: texteLibre,
    mission: texteLibre,
    langues_disponibles: liste,
    langue_active: texteLibre,
    // Chiffres factuels communiques par la direction (annee de creation, nombre de diplomes, etc.).
    // Tant que la valeur est vide, l'indicateur n'est pas affiche.
    chiffres_cles: z
      .array(z.object({ valeur: texteLibre, label: texteLibre }))
      .optional(),
    // Champs de donnees non confirmes : a remplir par la direction du Centre.
    // Tant qu'ils sont vides, aucune section publique ne les affiche.
    places_disponibles: texteLibre,
    pieces_a_fournir: liste,
    horaires_secretariat: texteLibre,
  }),
});

const navigation = defineCollection({
  loader: file('contenu/navigation.json'),
  schema: z.object({
    lang: langue,
    liens: z
      .array(
        z.object({
          titre: z.string(),
          url: z.string(),
          ordre: z.number().optional(),
          groupe: z.enum(['decouvrir', 'agir']).optional(),
        })
      )
      .optional(),
    liens_pied: z.array(z.object({ titre: z.string(), url: z.string() })).optional(),
  }),
});

// Une filiere de formation. Seules les valeurs confirmees par le Centre sont affichees.
const filieres = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: 'contenu/filieres', generateId: identifiantBilingue }),
  schema: z.object({
    lang: langue,
    titre: z.string(),
    slug: texteLibre,
    ordre: z.number().optional(),
    publie: publiable,
    code: texteLibre,
    resume: texteLibre,
    duree: texteLibre,
    niveau_acces: texteLibre,
    frais: texteLibre,
    capacite: texteLibre,
    diplome: texteLibre,
    conditions_admission: liste,
    debouches: liste,
    contact: texteLibre,
    // Pictogramme de la filiere (metal, electricite, textile, automobile, menuiserie, graphique, maconnerie).
    icone: texteLibre,
    photo: texteLibre,
    photo_legende: texteLibre,
  }),
});

const actualites = defineCollection({
  loader: glob({ pattern: '**/*.md', base: 'contenu/actualites' }),
  schema: z.object({
    lang: langue,
    titre: z.string(),
    date: z.coerce.date(),
    date_affichage: texteLibre,
    categorie: texteLibre,
    resume: texteLibre,
    image: texteLibre,
    image_legende: texteLibre,
    publie: publiable,
  }),
});

const evenements = defineCollection({
  loader: glob({ pattern: '**/*.md', base: 'contenu/evenements' }),
  schema: z.object({
    lang: langue,
    titre: z.string(),
    date: z.coerce.date(),
    lieu: texteLibre,
    heure: texteLibre,
    resume: texteLibre,
    publie: publiable,
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: 'contenu/pages', generateId: identifiantBilingue }),
  schema: z.object({
    lang: langue,
    titre: z.string(),
    description: texteLibre,
    slug: texteLibre,
    ordre: z.number().optional(),
    publie: publiable,
    // Une page peut demander l'affichage de la frise chronologique (collection chronologie).
    chronologie: z.boolean().optional(),
  }),
});

// Frise chronologique des reperes du Centre. Affichee uniquement sur les pages
// dont le frontmatter porte « chronologie: true ». Vide = section masquee.
const chronologie = defineCollection({
  loader: file('contenu/chronologie.json'),
  schema: z.object({
    lang: langue,
    annee: z.string(),
    titre: z.string(),
    texte: texteLibre,
    ordre: z.number().optional(),
  }),
});

const telechargements = defineCollection({
  loader: file('contenu/telechargements.json'),
  schema: z.object({
    lang: langue,
    titre: z.string(),
    url: z.string(),
    format: texteLibre,
    taille: texteLibre,
    description: texteLibre,
  }),
});

const faq = defineCollection({
  loader: file('contenu/faq.json'),
  schema: z.object({
    lang: langue,
    question: z.string(),
    reponse: z.string(),
    ordre: z.number().optional(),
  }),
});

// Partenaires du Centre, affiches en bandeau defilant sur l'accueil.
// Une entree sans url s'affiche en texte seul ; tableau vide = bandeau masque.
const partenaires = defineCollection({
  loader: file('contenu/partenaires.json'),
  schema: z.object({
    lang: langue,
    nom: z.string(),
    role: texteLibre,
    url: texteLibre,
    logo: texteLibre,
    ordre: z.number().optional(),
  }),
});

const galerie = defineCollection({
  loader: file('contenu/galerie.json'),
  schema: z.object({
    lang: langue,
    titre: texteLibre,
    date: texteLibre,
    media: z
      .array(
        z.object({
          url: z.string(),
          legende: texteLibre,
          credits: texteLibre,
          type: texteLibre,
        })
      )
      .optional(),
  }),
});

// Temoignages de réussite : un temoignage par objet, masque tant que le
// tableau est vide ou qu'un champ obligatoire manque.
const temoignages = defineCollection({
  loader: file('contenu/temoignages.json'),
  schema: z.object({
    lang: langue,
    nom: texteLibre,
    metier: texteLibre,
    texte: z.string(),
    photo: texteLibre,
    ordre: z.number().optional(),
  }),
});

export const collections = {
  temoignages,
  organisation,
  site,
  navigation,
  filieres,
  actualites,
  evenements,
  pages,
  telechargements,
  faq,
  galerie,
  chronologie,
  partenaires,
};
