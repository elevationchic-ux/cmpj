// Couche i18n du site. Le Cameroun est bilingue : le site est publié en français (racine)
// et en anglais (préfixe /en). La langue est dérivée de l'URL de la requête, jamais d'un
// cookie de session pour le rendu : chaque page existe dans ses deux langues.
// Règle : aucun texte n'est inventé, l'anglais est la traduction fidèle du français publié.

export type Lang = 'fr' | 'en';

export const LOCALES: Lang[] = ['fr', 'en'];
export const DEFAULT_LOCALE: Lang = 'fr';

const EN_PREFIX = '/en';

// Nom natif de chaque langue, affiché tel quel (non traduit) dans la bascule.
export const LANG_NAME: Record<Lang, string> = { fr: 'Français', en: 'English' };

// Détecte la langue à partir du chemin. '/en' ou '/en/...' = anglais, sinon français.
export function getLang(pathname: string): Lang {
  return pathname === EN_PREFIX || pathname.startsWith(`${EN_PREFIX}/`) ? 'en' : 'fr';
}

// Applique la langue à un chemin relatif interne (ex. '/formations/' -> '/en/formations/').
export function localizeUrl(pathname: string, lang: Lang): string {
  if (lang === 'en') {
    if (getLang(pathname) === 'en') return pathname;
    return pathname === '/' ? `${EN_PREFIX}/` : `${EN_PREFIX}${pathname}`;
  }
  // français : retire le préfixe /en
  if (getLang(pathname) !== 'en') return pathname;
  const stripped = pathname.slice(EN_PREFIX.length);
  return stripped === '' ? '/' : stripped;
}

// Chemin de la page miroir dans l'autre langue, à partir du chemin courant.
export function counterpartUrl(pathname: string, fromLang: Lang): string {
  const target: Lang = fromLang === 'en' ? 'fr' : 'en';
  return localizeUrl(pathname, target);
}

// Écrit un petit nombre en lettres pour l'accroche de l'accueil (0 à 20, au-delà : chiffre).
export function nombreEnLettres(lang: Lang, n: number): string {
  const fr = [
    'zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf',
    'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf', 'vingt',
  ];
  const en = [
    'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
    'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty',
  ];
  const table = lang === 'en' ? en : fr;
  return n >= 0 && n <= 20 ? table[n] : String(n);
}

// Dates dans la langue courante, sans dépendance externe.
export function formatDate(date: Date, lang: Lang): string {
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function formatDateCourt(date: Date, lang: Lang): string {
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

type Entrée = { fr: string; en: string };

// Libellés d'interface. Regroupés ici pour que la traduction reste une opération centralisée.
const UI: Record<string, Entrée> = {
  // Accessibilité, divers
  'a11y.skip': { fr: 'Aller au contenu', en: 'Skip to content' },
  'a11y.back_home': { fr: "Retour à l'accueil", en: 'Back to home' },
  'a11y.main_nav': { fr: 'Navigation principale', en: 'Main navigation' },
  'a11y.breadcrumb': { fr: "Fil d'Ariane", en: 'Breadcrumb' },
  'a11y.footer_links': { fr: 'Liens de pied de page', en: 'Footer links' },
  'a11y.toggle': { fr: 'Changer de langue', en: 'Change language' },
  'a11y.news_nav': { fr: 'Navigation entre les actualités', en: 'News navigation' },
  'a11y.text_size': { fr: 'Taille du texte', en: 'Text size' },
  'a11y.display_options': { fr: 'Options d’affichage', en: 'Display options' },
  'a11y.contrast': { fr: 'Contraste élevé', en: 'High contrast' },
  'a11y.print': { fr: 'Imprimer cette page', en: 'Print this page' },
  'a11y.new_tab': { fr: ' (nouvel onglet)', en: ' (new tab)' },
  'footer.credit': { fr: 'Site conçu par Code Axis Digital Cameroun (CADC)', en: 'Website designed by Code Axis Digital Cameroun (CADC)' },

  // En-tête
  'header.menu': { fr: 'Menu', en: 'Menu' },
  'header.apply': { fr: 'S’inscrire', en: 'Enrol' },

  // Bouton « Écouter » (synthèse vocale, aucune donnée audio à télécharger)
  'listen.label': { fr: 'Écouter', en: 'Listen' },
  'listen.stop': { fr: 'Arrêter', en: 'Stop' },
  'listen.aria': {
    fr: 'Écouter ce texte à voix haute',
    en: 'Listen to this text aloud',
  },
  'listen.hero': { fr: 'Écouter la présentation', en: 'Listen to the presentation' },
  'listen.steps': { fr: 'Écouter les étapes', en: 'Listen to the steps' },

  // Métadonnées filières
  'meta.outcome': { fr: 'Débouchés', en: 'Outcomes' },

  // Admission : pictogrammes des pièces
  'admission.pieces_title': { fr: 'Exemples de pièces à fournir', en: 'Examples of required documents' },
  'admission.pieces_note': {
    fr: 'La liste exacte des pièces est communiquée par le secrétariat pour chaque session.',
    en: 'The exact list of documents is provided by the secretariat for each session.',
  },
  'admission.doc_photo': { fr: 'Photo d’identité', en: 'ID photo' },
  'admission.doc_acte': { fr: 'Acte de naissance ou CNI', en: 'Birth certificate or ID card' },
  'admission.doc_dossier': { fr: 'Dossier de candidature rempli', en: 'Completed application file' },
  'admission.doc_frais': { fr: 'Frais de scolarité', en: 'Tuition fees' },

  // Accueil : galerie et témoignages
  'home.gallery_title': { fr: 'En images', en: 'In pictures' },
  'home.gallery_link': { fr: 'Toute la galerie', en: 'All photos' },
  'home.testimonials_title': { fr: 'Ils ont réussi', en: 'They succeeded' },
  'header.discover': { fr: 'Découvrir', en: 'Explore' },
  'header.act': { fr: 'Agir', en: 'Get involved' },

  // Pied de page
  'footer.find': { fr: 'Nous situer et joindre', en: 'Find and contact us' },
  'footer.contact_note': {
    fr: 'Coordonnées du secrétariat communiquées sur la page Contact.',
    en: 'Contact details of the secretariat are published on the Contact page.',
  },
  'footer.follow': { fr: 'Suivre le Centre', en: 'Follow the Centre' },
  'footer.site': { fr: 'Le site', en: 'This site' },
  'footer.facebook': { fr: 'Page Facebook', en: 'Facebook page' },
  'footer.instagram': { fr: 'Compte Instagram', en: 'Instagram account' },
  'footer.linkedin': { fr: 'Page LinkedIn', en: 'LinkedIn page' },
  'footer.youtube': { fr: 'Chaîne YouTube', en: 'YouTube channel' },
  'footer.tiktok': { fr: 'Compte TikTok', en: 'TikTok account' },
  'footer.updated': { fr: 'Dernière mise à jour', en: 'Last updated' },

  // Événements à venir (accueil)
  'home.events_title': { fr: 'Prochains événements', en: 'Upcoming events' },
  'home.events_link': { fr: 'Tout l’agenda', en: 'Full calendar' },
  'calendar.title': { fr: 'Calendrier des sessions', en: 'Training calendar' },
  'calendar.intro': { fr: 'Les dates publiées par le Centre apparaissent dans le calendrier. Les autres renseignements sont à confirmer auprès du secrétariat.', en: 'Dates published by the Centre appear in the calendar. Please confirm other details with the secretariat.' },
  'calendar.month_events': { fr: 'Sessions et rendez-vous', en: 'Sessions and events' },
  'calendar.key': { fr: 'Les jours en vert signalent une session publiée.', en: 'Green dates mark a published session.' },
  'calendar.empty': { fr: 'Aucun autre rendez-vous daté n’est publié pour le moment.', en: 'No other dated events have been published yet.' },
  'calendar.normal_title': { fr: 'Cycle normal', en: 'Regular cycle' },
  'calendar.normal_duration': { fr: '3 ans, de septembre à la soutenance', en: '3 years, from September to the defence' },
  'calendar.normal_desc': { fr: 'Parcours de formation classique. Le calendrier détaillé est communiqué par le Centre.', en: 'Regular training pathway. The detailed schedule is provided by the Centre.' },
  'calendar.accelerated_title': { fr: 'Formation accélérée 2027', en: 'Accelerated training 2027' },
  'calendar.accelerated_date': { fr: 'Prochaine rentrée : 25 janvier 2027', en: 'Next intake: 25 January 2027' },
  'calendar.accelerated_fee': { fr: '150 000 FCFA pour toutes les filières', en: 'CFA 150,000 for all trades' },
  'calendar.accelerated_desc': { fr: 'Niveau BEPC/CAP à Licence, 15 places par salle. Attestation de fin de formation et DQP.', en: 'BEPC/CAP to Bachelor’s degree entry level, 15 places per classroom. Certificate of completion and DQP.' },
  'calendar.location': { fr: 'New-Bell, derrière la sous-préfecture', en: 'New-Bell, behind the sub-prefecture' },

  // Barre d'action mobile
  'mob.choose': { fr: 'Choisir une filière', en: 'Choose a trade' },
  'mob.pre': { fr: 'Se préinscrire', en: 'Pre-register' },
  'mob.call': { fr: 'Appeler', en: 'Call' },

  // Bouton WhatsApp
  'wa.aria': { fr: 'Écrire au Centre sur WhatsApp', en: 'Message the Centre on WhatsApp' },
  'wa.label': { fr: 'WhatsApp', en: 'WhatsApp' },
  'wa.msg.general': {
    fr: 'Bonjour, je souhaite des informations sur le CMPJ Régional du Littoral.',
    en: 'Hello, I would like information about the CMPJ Regional Centre of the Littoral.',
  },

  // Accueil
  'home.centre_default': { fr: 'Centre de formation', en: 'Vocational training centre' },
  'home.cta_trades': { fr: 'Voir les filières', en: 'View the trades' },
  'home.cta_apply': { fr: 'Pré-inscription en ligne', en: 'Apply online' },
  'home.cta_contact': { fr: 'Écrire au Centre', en: 'Contact the Centre' },
  'home.practical': { fr: 'Informations pratiques', en: 'Practical information' },
  'home.address': { fr: 'Adresse', en: 'Address' },
  'home.hours': { fr: 'Horaires', en: 'Opening hours' },
  'home.phone': { fr: 'Téléphone', en: 'Phone' },
  'home.tutelle': { fr: 'Tutelle', en: 'Supervising ministry' },
  'home.contact_here_1': {
    fr: 'Retrouvez le détail des coordonnées sur la page ',
    en: 'You can find the full contact details on the ',
  },
  'home.contact_here_2': { fr: 'Contact', en: 'Contact' },
  'home.choose_title': { fr: 'Choisissez votre métier', en: 'Choose your trade' },
  'home.all_trades': { fr: 'Toutes les filières', en: 'All trades' },
  'home.discover_trade': { fr: 'Découvrir le métier', en: 'Discover the trade' },
  'home.partners_label': { fr: 'Partenaires', en: 'Partners' },
  'home.partners_tutelle': { fr: 'Tutelle institutionnelle', en: 'Institutional supervision' },
  'home.partners_support': { fr: 'Partenaires, institutions et acteurs associés', en: 'Partners, institutions and associated organisations' },
  'home.hero_label': { fr: 'Présentation du Centre et sessions à venir', en: 'About the Centre and upcoming sessions' },
  'home.hero_next': { fr: 'Diapositive suivante', en: 'Next slide' },
  'home.hero_previous': { fr: 'Diapositive précédente', en: 'Previous slide' },
  'home.hero_pause': { fr: 'Mettre le défilement en pause', en: 'Pause slideshow' },
  'home.hero_resume': { fr: 'Reprendre le défilement', en: 'Resume slideshow' },
  'home.hero_slide_intro': { fr: 'Le Centre', en: 'The Centre' },
  'home.hero_slide_session': { fr: 'Session 2027', en: '2027 intake' },
  'home.hero_session_title': { fr: 'Une session accélérée dès le 25 janvier 2027', en: 'Accelerated training starts on 25 January 2027' },
  'home.hero_session_desc': { fr: 'Une nouvelle occasion de se former dans la filière de votre choix. Le cycle normal se déroule sur trois ans, à partir de septembre, jusqu’à la soutenance.', en: 'A new opportunity to train in the trade of your choice. The regular cycle runs for three years, starting in September and ending with the defence.' },
  'home.hero_session_fee': { fr: '150 000 FCFA pour toutes les filières en mode accéléré.', en: 'CFA 150,000 for all trades in the accelerated programme.' },
  'home.hero_session_cta': { fr: 'Découvrir les formations', en: 'Explore training' },
  'home.services_title': { fr: 'Le Centre, au service des jeunes et de la communauté', en: 'The Centre, serving young people and the community' },
  'home.services_intro': { fr: 'Foires, rencontres et services : le CMPJ-R développe des occasions de collaboration avec les entreprises et les ménages. Contactez le Centre pour connaître les modalités disponibles.', en: 'Fairs, meet-ups and services: CMPJ-R is developing opportunities to work with businesses and households. Contact the Centre to learn about current arrangements.' },
  'home.services_fairs_title': { fr: 'Foires & rencontres', en: 'Fairs & meet-ups' },
  'home.services_fairs_desc': { fr: 'Des temps forts pour faire découvrir les métiers et rapprocher jeunes, familles et acteurs locaux. Les dates seront annoncées dans l’agenda.', en: 'Events to showcase trades and bring young people, families and local organisations together. Dates will be announced in the calendar.' },
  'home.services_business_title': { fr: 'Pour les entreprises', en: 'For businesses' },
  'home.services_business_desc': { fr: 'Le Centre souhaite développer des collaborations et services adaptés aux besoins des organisations. Échangez avec l’équipe pour préciser votre demande.', en: 'The Centre aims to develop collaborations and services tailored to organisations. Contact the team to discuss your needs.' },
  'home.services_households_title': { fr: 'Pour les ménages', en: 'For households' },
  'home.services_households_desc': { fr: 'Renseignez-vous sur les services proposés au fil des ateliers et des disponibilités du Centre.', en: 'Ask about services offered through the Centre’s workshops and current availability.' },
  'home.services_contact': { fr: 'Parler de votre besoin', en: 'Discuss your needs' },
  'home.hero_title': {
    fr: 'Apprendre un vrai métier, à Douala, dans un Centre public.',
    en: 'Learn a real trade in Douala, at a public Centre.',
  },
  'home.brief_title': { fr: 'En bref', en: 'At a glance' },
  'home.brief_place': { fr: 'Lieu', en: 'Location' },
  'home.brief_admissions': { fr: 'Admissions', en: 'Admissions' },
  'home.brief_admissions_open': {
    fr: 'Pré-inscription en ligne ouverte',
    en: 'Online pre-registration open',
  },
  'home.brief_secretariat': { fr: 'Secrétariat', en: 'Secretariat' },
  'home.brief_contact_link': { fr: 'Contacter', en: 'Contact' },
  'home.steps_title': { fr: "S'inscrire en trois étapes", en: 'Register in three steps' },
  'home.step1_h': { fr: 'Choisir sa filière', en: 'Choose your trade' },
  'home.step1_1': { fr: 'Comparer les métiers et leurs débouchés', en: 'Compare the trades and their outcomes' },
  'home.step1_2': {
    fr: ' jusqu’à trouver celui qui correspond à votre projet.',
    en: ' until you find the one that matches your plans.',
  },
  'home.step2_h': { fr: 'Se pré-inscrire en ligne', en: 'Pre-register online' },
  'home.step2_1': { fr: 'Remplir la pré-inscription', en: 'Complete the pre-registration' },
  'home.step2_2': {
    fr: ' : le secrétariat vous recontacte et vous indique les pièces à réunir.',
    en: ' : the secretariat contacts you back and tells you which documents to gather.',
  },
  'home.step3_h': { fr: 'Déposer le dossier au secrétariat', en: 'Submit your file at the secretariat' },
  'home.step3_1': {
    fr: 'Apporter le dossier complété au secrétariat de New-Bell ; ',
    en: 'Bring the completed file to the New-Bell secretariat; ',
  },
  'home.step3_link': { fr: 'voir comment s’y rendre', en: 'see how to get there' },
  'home.step3_2': { fr: '.', en: '.' },
  'home.news_title': { fr: 'Actualités', en: 'News' },
  'home.all_news': { fr: 'Toutes les actualités', en: 'All news' },
  // Éléments de l'accroche (phrase générée à partir des données réelles du Centre).
  'home.acc_centre': { fr: 'un Centre', en: 'a Centre' },
  'home.acc_at': { fr: ' à ', en: ' in ' },
  'home.acc_one': { fr: 'métier à apprendre', en: 'trade to learn' },
  'home.acc_plural': { fr: 'métiers à apprendre', en: 'trades to learn' },

  // Libellés communs de fiche (métadonnées)
  'meta.duration': { fr: 'Durée', en: 'Duration' },
  'meta.level': { fr: "Niveau d'accès", en: 'Entry level' },
  'meta.fees': { fr: 'Frais', en: 'Fees' },
  'meta.capacity': { fr: 'Capacité', en: 'Capacity' },
  'meta.award': { fr: 'Diplôme', en: 'Award' },

  // Index des formations
  'formations.heading': { fr: 'Formations', en: 'Training' },
  'formations.search_label': { fr: 'Rechercher un métier', en: 'Search a trade' },
  'formations.search_placeholder': { fr: 'Nom de la filière', en: 'Trade name' },
  'formations.card_cta': { fr: 'Voir la filière', en: 'View the trade' },
  'formations.empty_search': { fr: 'Aucune filière ne correspond à votre recherche.', en: 'No trade matches your search.' },
  'formations.nb_resultats': { fr: 'Resultats : {n}', en: 'Results: {n}' },
  'formations.empty_list': {
    fr: 'Le Centre communique ses filières ouvertes à la formation sur cette page.',
    en: 'The Centre announces the trades open for training on this page.',
  },
  'formations.footnote': {
    fr: 'Les durées, niveaux d’accès et frais sont précisés pour chaque session par la direction du Centre et rappelés au secrétariat lors du retrait du dossier.',
    en: 'Durations, entry levels and fees are set for each session by the Centre’s management and confirmed at the secretariat when you collect your file.',
  },

  // Fiche métier
  'fiche.requirements': { fr: "Conditions d'admission", en: 'Entry requirements' },
  'fiche.outcomes': { fr: 'Débouchés', en: 'Career opportunities' },
  'fiche.apply': { fr: 'Se préinscrire', en: 'Apply' },
  'fiche.contact': { fr: 'Écrire au Centre', en: 'Contact the Centre' },
  'fiche.q_label': { fr: 'Une question sur cette formation ?', en: 'A question about this training?' },
  'fiche.whatsapp_link': { fr: 'Écrire sur WhatsApp', en: 'Write on WhatsApp' },
  'fiche.prev': { fr: 'Filière précédente', en: 'Previous trade' },
  'fiche.next': { fr: 'Filière suivante', en: 'Next trade' },
  'fiche.back_top': { fr: 'Retour en haut de la page', en: 'Back to top of page' },
  'fiche.fallback': {
    fr: "est dispensée au CMPJ Régional du Littoral. Le détail du programme, les conditions d'admission, les frais et le calendrier de la session sont communiqués par le secrétariat du Centre.",
    en: "is taught at the CMPJ Regional Centre of the Littoral. Programme details, entry requirements, fees and the session calendar are provided by the Centre's secretariat.",
  },
  'fiche.whatsapp_msg': {
    fr: 'Bonjour, je souhaite des renseignements sur la filière ',
    en: 'Hello, I would like information about the ',
  },
  'fiche.whatsapp_msg_end': {
    fr: ' du CMPJ Régional du Littoral.',
    en: ' trade at the CMPJ Regional Centre of the Littoral.',
  },
  'fiche.home': { fr: 'Accueil', en: 'Home' },
  'fiche.formations': { fr: 'Formations', en: 'Training' },

  // Page Contact
  'contact.heading': { fr: 'Contact', en: 'Contact' },
  'contact.coords': { fr: 'Coordonnées', en: 'Contact details' },
  'contact.dt_address': { fr: 'Adresse', en: 'Address' },
  'contact.dt_hours': { fr: "Horaires d'ouverture", en: 'Opening hours' },
  'contact.dt_phone': { fr: 'Téléphone', en: 'Phone' },
  'contact.dt_email': { fr: 'Adresse électronique', en: 'Email address' },
  'contact.no_coords': {
    fr: 'Les coordonnées complètes du secrétariat sont communiquées par la direction du Centre.',
    en: "The full contact details of the secretariat are provided by the Centre's management.",
  },
  'contact.whatsapp': { fr: 'Écrire sur WhatsApp', en: 'Message on WhatsApp' },
  'contact.map_button': { fr: "Afficher le plan d'accès", en: 'Show the access map' },
  'contact.map_title': { fr: "Plan d'accès", en: 'Access map' },
  'contact.write': { fr: 'Écrire au Centre', en: 'Write to the Centre' },
  'contact.write_lede': {
    fr: 'Décrivez votre demande. Le secrétariat du Centre la reçoit.',
    en: "Describe your request. The Centre's secretariat receives it.",
  },
  'contact.desc': {
    fr: 'Contacter le CMPJ Régional du Littoral à New-Bell, Douala : adresse du Centre et formulaire de contact.',
    en: 'Contact the CMPJ Regional Centre of the Littoral in New-Bell, Douala: Centre address and contact form.',
  },
  'contact.whatsapp_msg': {
    fr: 'Bonjour, je souhaite contacter le CMPJ Régional du Littoral.',
    en: 'Hello, I would like to contact the CMPJ Regional Centre of the Littoral.',
  },
  'contact.home': { fr: 'Accueil', en: 'Home' },

  // Page Admission
  'admission.heading': { fr: 'Admission et inscription', en: 'Admission and enrolment' },
  'admission.fallback': {
    fr: "L'admission se fait par le dépôt d'un dossier complet au secrétariat du Centre. Les conditions, pièces et frais propres à chaque filière sont précisés lors du retrait du dossier.",
    en: 'Admission requires submitting a complete file at the Centre’s secretariat. The conditions, documents and fees specific to each trade are set out when you collect the file.',
  },
  'admission.pre_h': { fr: 'Pré-inscription en ligne', en: 'Online pre-registration' },
  'admission.q_before': {
    fr: 'Une question avant de déposer votre dossier ?',
    en: 'A question before you submit your file?',
  },
  'admission.whatsapp_link': { fr: 'Écrire sur WhatsApp', en: 'Write on WhatsApp' },
  'admission.whatsapp_msg': {
    fr: "Bonjour, je souhaite des renseignements sur l'inscription au CMPJ Régional du Littoral.",
    en: 'Hello, I would like information about enrolment at the CMPJ Regional Centre of the Littoral.',
  },
  'admission.home': { fr: 'Accueil', en: 'Home' },

  // Formulaires (libellés et messages)
  'form.name': { fr: 'Nom', en: 'Name' },
  'form.first_name': { fr: 'Prénom', en: 'First name' },
  'form.email': { fr: 'Adresse électronique', en: 'Email address' },
  'form.phone': { fr: 'Téléphone', en: 'Phone' },
  'form.subject': { fr: 'Objet', en: 'Subject' },
  'form.message': { fr: 'Message', en: 'Message' },
  'form.trade': { fr: 'Filière souhaitée', en: 'Chosen trade' },
  'form.trade_placeholder': { fr: 'Choisir une filière', en: 'Choose a trade' },
  'form.birth_year': { fr: 'Année de naissance', en: 'Year of birth' },
  'form.note_label': { fr: 'Précision utile', en: 'Additional information' },
  'form.required_note': {
    fr: "Les champs marqués d'un astérisque sont obligatoires.",
    en: 'Fields marked with an asterisk are required.',
  },
  'form.consent_before': { fr: "J'accepte la ", en: 'I accept the ' },
  'form.consent_link': { fr: 'politique de confidentialité', en: 'privacy policy' },
  'form.consent_after': { fr: '.', en: '.' },
  'form.pre_note': {
    fr: 'Cette pré-inscription prépare le dépôt du dossier et ne vaut pas inscription définitive. Les informations saisies ne sont pas publiées.',
    en: 'This pre-registration prepares your file submission and is not a final enrolment. The information you enter is not published.',
  },
  'form.send': { fr: 'Envoyer', en: 'Send' },
  'form.submit_pre': { fr: 'Envoyer la pré-inscription', en: 'Submit pre-registration' },
  'form.ok_contact': {
    fr: 'Votre message a bien été transmis au Centre.',
    en: 'Your message has been sent to the Centre.',
  },
  'form.ok_pre': {
    fr: "Votre pré-inscription a bien été enregistrée. Retirez ensuite le dossier auprès du secrétariat pour finaliser l'inscription.",
    en: 'Your pre-registration has been recorded. Please then collect your file from the secretariat to complete the enrolment.',
  },
  'form.fail': {
    fr: "L'envoi a échoué. Vérifiez les champs indiqués ou réessayez.",
    en: 'Sending failed. Please check the highlighted fields or try again.',
  },

  // Messages de validation (serveur)
  'err.name': { fr: 'Indiquez votre nom.', en: 'Please enter your name.' },
  'err.first_name': { fr: 'Indiquez votre prénom.', en: 'Please enter your first name.' },
  'err.email': { fr: 'Indiquez une adresse électronique valide.', en: 'Please enter a valid email address.' },
  'err.message_short': { fr: 'Votre message est trop court.', en: 'Your message is too short.' },
  'err.message_long': {
    fr: 'Votre message dépasse la longueur autorisée.',
    en: 'Your message exceeds the allowed length.',
  },
  'err.phone': { fr: 'Indiquez un numéro de téléphone joignable.', en: 'Please enter a reachable phone number.' },
  'err.trade': { fr: 'Choisissez une filière.', en: 'Please choose a trade.' },
  'err.birth_year': { fr: 'Indiquez une année de naissance à quatre chiffres.', en: 'Please enter a four-digit birth year.' },
  'err.consent': {
    fr: 'Veuillez accepter la politique de confidentialité pour envoyer le formulaire.',
    en: 'Please accept the privacy policy to send the form.',
  },

  // Pages d'accusé sans JavaScript
  'ack.incomplete_contact': { fr: 'Formulaire incomplet', en: 'Incomplete form' },
  'ack.incomplete_body': {
    fr: "Votre message n'a pas pu être envoyé. Merci de corriger :",
    en: 'Your message could not be sent. Please correct:',
  },
  'ack.incomplete_pre': { fr: 'Pré-inscription incomplète', en: 'Incomplete pre-registration' },
  'ack.incomplete_pre_body': {
    fr: 'Certaines informations manquent ou sont incorrectes :',
    en: 'Some information is missing or incorrect:',
  },
  'ack.back_form': { fr: 'Revenir au formulaire', en: 'Return to the form' },
  'ack.sent': { fr: 'Message transmis', en: 'Message sent' },
  'ack.sent_body': {
    fr: 'Votre demande a bien été enregistrée. Le secrétariat du Centre la prend en charge.',
    en: "Your request has been recorded. The Centre's secretariat will handle it.",
  },
  'ack.sent_extra': {
    fr: 'Pour une réponse rapide, vous pouvez également écrire directement au Centre.',
    en: 'For a quick reply, you can also write to the Centre directly.',
  },
  'ack.pre_recorded': { fr: 'Pré-inscription enregistrée', en: 'Pre-registration recorded' },
  'ack.pre_recorded_body': {
    fr: 'Votre pré-inscription a bien été enregistrée. Elle prépare le dépôt du dossier et ne vaut pas inscription définitive.',
    en: 'Your pre-registration has been recorded. It prepares your file submission and is not a final enrolment.',
  },
  'ack.pre_recorded_extra': {
    fr: 'Complétez la démarche en retirant le dossier auprès du secrétariat, puis en le déposant avec les pièces demandées pour la session en cours.',
    en: 'Complete the process by collecting the file from the secretariat, then submitting it with the documents required for the current session.',
  },
  'ack.refused': { fr: 'Demande refusée', en: 'Request refused' },

  // Actualités
  'news.heading': { fr: 'Actualités et événements', en: 'News and events' },
  'news.upcoming': { fr: 'À venir', en: 'Upcoming' },
  'news.jobs': { fr: 'Carrières & offres d\'emploi', en: 'Careers & job openings' },
  'news.search_label': { fr: 'Rechercher', en: 'Search' },
  'news.search_placeholder': { fr: 'Titre ou résumé', en: 'Title or summary' },
  'news.category_label': { fr: 'Catégorie', en: 'Category' },
  'news.category_all': { fr: 'Toutes', en: 'All' },
  'news.empty': {
    fr: "Les annonces, cérémonies et informations du Centre sont publiées sur cette page, dans l'ordre chronologique.",
    en: 'Announcements, ceremonies and information from the Centre are published on this page, in chronological order.',
  },
  'news.nb_resultats': { fr: 'Resultats : {n}', en: 'Results: {n}' },
  'news.feed_rss': { fr: 'Flux RSS', en: 'RSS feed' },
  'news.feed_ics': { fr: 'Agenda (.ics)', en: 'Calendar (.ics)' },
  'news.desc': {
    fr: 'Annonces, cérémonies et informations publiées par le CMPJ Régional du Littoral.',
    en: 'Announcements, ceremonies and information published by the CMPJ Regional Centre of the Littoral.',
  },
  'news.home': { fr: 'Accueil', en: 'Home' },
  'news.crumb': { fr: 'Actualités', en: 'News' },
  'news.title_suffix': { fr: " | Actualités du CMPJ Régional du Littoral", en: ' | CMPJ Regional Centre of the Littoral news' },

  // Galerie
  'gallery.heading': { fr: 'Galerie', en: 'Gallery' },
  'gallery.empty': {
    fr: 'La galerie présente les photographies et les vidéos des ateliers, des apprenants et des cérémonies du Centre, publiées avec l’autorisation de la direction.',
    en: 'The gallery presents photographs and videos of the workshops, learners and ceremonies of the Centre, published with the management’s authorisation.',
  },
  'gallery.desc': {
    fr: 'Photographies et vidéos des activités du CMPJ Régional du Littoral à New-Bell, Douala.',
    en: 'Photographs and videos of the activities of the CMPJ Regional Centre of the Littoral in New-Bell, Douala.',
  },

  // Téléchargements
  'downloads.heading': { fr: 'Documents à télécharger', en: 'Downloadable documents' },

  // Plan du site
  // Recherche globale
  'search.title': { fr: 'Recherche', en: 'Search' },
  'search.heading': { fr: 'Rechercher sur le site', en: 'Search the site' },
  'search.desc': {
    fr: 'Filières, actualités et événements publiés par le Centre.',
    en: 'Trades, news and events published by the Centre.',
  },
  'search.label': { fr: 'Votre recherche', en: 'Your search' },
  'search.placeholder': { fr: 'Un mot, un métier, une formation…', en: 'A word, a trade, a course…' },
  'search.nb_resultats': { fr: 'Résultats : {n}', en: 'Results: {n}' },
  'search.empty': { fr: 'Aucun résultat. Essayez un autre mot ou consultez le plan du site.', en: 'No result. Try another word or browse the site map.' },
  'search.no_content': { fr: 'Aucun contenu indexé pour le moment.', en: 'No content indexed yet.' },
  'search.type_formation': { fr: 'Filière', en: 'Trade' },
  'search.type_actualite': { fr: 'Actualité', en: 'News' },
  'search.type_evenement': { fr: 'Événement', en: 'Event' },

  // Libelles du flux iCalendar
  'ev.time': { fr: 'Heure', en: 'Time' },
  'ev.place': { fr: 'Lieu', en: 'Location' },

  // Foire aux questions (page Admission)
  'faq.heading': { fr: 'Questions fréquentes', en: 'Frequently asked questions' },

  // Frise chronologique (page Le Centre)
  'chrono.heading': { fr: 'Repères', en: 'Key dates' },

  // Bandeau d'appel final de l'accueil
  'home.band_h': { fr: 'Prêt à construire votre avenir ?', en: 'Ready to build your future?' },
  'home.band_p': {
    fr: 'Choisissez une filière, préparez votre dossier et rejoignez le Centre.',
    en: 'Choose a trade, prepare your file and join the Centre.',
  },

  'sitemap.heading': { fr: 'Plan du site', en: 'Site map' },
  'sitemap.sections': { fr: 'Sections', en: 'Sections' },
  'sitemap.trades': { fr: 'Filières', en: 'Trades' },
  'sitemap.news': { fr: 'Actualités', en: 'News' },
  'sitemap.legal': { fr: 'Mentions légales', en: 'Legal notice' },
  'sitemap.privacy': { fr: 'Confidentialité', en: 'Privacy' },
  'sitemap.desc': { fr: 'Toutes les pages du site du CMPJ Régional du Littoral.', en: 'All pages of the CMPJ Regional Centre of the Littoral website.' },

  // Pages d'erreur
  '404.title': { fr: 'Page introuvable', en: 'Page not found' },
  '404.body': {
    fr: "L'adresse demandée ne correspond à aucune page du site du CMPJ Régional du Littoral. La page a peut-être été déplacée ou son adresse comporte une erreur.",
    en: 'The requested address does not match any page on the CMPJ Regional Centre of the Littoral website. The page may have been moved, or the address contains an error.',
  },
  '404.desc': { fr: 'La page demandée est introuvable.', en: 'The requested page cannot be found.' },
  '404.home': { fr: "Retour à l'accueil", en: 'Back to home' },
  '404.sitemap': { fr: 'Consulter le plan du site', en: 'View the site map' },
  '404.contact': { fr: 'Contacter le Centre', en: 'Contact the Centre' },
  '404.search': { fr: 'Rechercher', en: 'Search' },
  '500.title': { fr: 'Erreur du site', en: 'Site error' },
  '500.heading': { fr: 'Une erreur est survenue', en: 'An error occurred' },
  '500.body': {
    fr: "Le serveur n'a pas pu traiter la demande. Réessayez dans quelques instants. Si le problème persiste, vous pouvez contacter le Centre par un autre moyen.",
    en: 'The server could not process the request. Please try again in a moment. If the problem persists, you can contact the Centre by another means.',
  },
  '500.desc': {
    fr: "Une erreur est survenue lors de l'affichage de la page.",
    en: 'An error occurred while displaying the page.',
  },
  '500.home': { fr: "Retour à l'accueil", en: 'Back to home' },
  '500.contact': { fr: 'Contacter le Centre', en: 'Contact the Centre' },

  // Suffixe de titre commun (marque : nom officiel, non traduit)
  'brand.suffix': { fr: ' | CMPJ Régional du Littoral', en: ' | CMPJ Regional Centre of the Littoral' },
};

// Traduit une clé pour une langue. En cas de clé inconnue, renvoie la clé (visible, non silencieux).
export function t(lang: Lang, key: string): string {
  const e = UI[key];
  if (!e) return key;
  return e[lang];
}
