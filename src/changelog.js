import { translations } from "./i18n";

/**
 * Patch notes shown in the profile, newest first. Each release adds an entry
 * here and bumps `version` in package.json to the same number.
 *
 * Unlike the rest of the interface, the notes carry both languages in one
 * place: they are written once per release and read as a whole.
 */
const RELEASES = [
  {
    version: "2.3.2",
    date: "2026-12-03",
    fr: {
      title: "Le champ en cours de saisie reste visible",
      items: [
        "Quand le clavier s'ouvre dans une fenêtre longue (ajouter un rayon, par exemple), la fenêtre défile jusqu'au champ où vous écrivez.",
      ],
    },
    en: {
      title: "The field you type in stays visible",
      items: [
        "When the keyboard opens in a long sheet (adding an aisle, for example), the sheet scrolls to the field you are typing in.",
      ],
    },
  },
  {
    version: "2.3.1",
    date: "2026-12-03",
    fr: {
      title: "Le clavier ne cache plus les fenêtres",
      items: [
        "Une fenêtre qui s'ouvre avec le clavier (rejoindre une liste, nouveau rayon, profil…) s'affiche désormais juste au-dessus du clavier au lieu d'être cachée dessous.",
      ],
    },
    en: {
      title: "The keyboard no longer hides sheets",
      items: [
        "A sheet that opens with the keyboard (joining a list, new aisle, profile…) now sits right above the keyboard instead of being hidden behind it.",
      ],
    },
  },
  {
    version: "2.3.0",
    date: "2026-12-03",
    fr: {
      title: "Listes terminées effacées plus tôt",
      items: [
        "Une liste terminée est désormais effacée 48 heures après, au lieu de 7 jours.",
        "Les listes déjà terminées gardent la date d'effacement annoncée.",
      ],
    },
    en: {
      title: "Finished lists erased sooner",
      items: [
        "A finished list is now erased 48 hours later, instead of 7 days.",
        "Lists already finished keep the erase date they were given.",
      ],
    },
  },
  {
    version: "2.2.0",
    date: "2026-12-03",
    fr: {
      title: "Nouveau logo",
      items: [
        "Cabas a un nouveau logo : un cabas coché.",
        "Il remplace l'ancien sur l'écran d'accueil du téléphone, dans l'onglet du navigateur et dans l'en-tête de l'app.",
        "Un lien de liste partagé dans Messages ou WhatsApp affiche désormais un aperçu avec le logo.",
      ],
    },
    en: {
      title: "New logo",
      items: [
        "Cabas has a new logo: a ticked shopping bag.",
        "It replaces the old one on the phone's home screen, in the browser tab and in the app header.",
        "A list link shared in Messages or WhatsApp now shows a preview with the logo.",
      ],
    },
  },
  {
    version: "2.1.0",
    date: "2026-12-02",
    fr: {
      title: "Les comptes arrivent",
      items: [
        "Créez un compte pour retrouver vos listes sur tous vos appareils.",
        "Les listes de ce téléphone peuvent être rattachées à votre compte.",
        "Modifiez votre prénom, votre email et votre mot de passe depuis le profil.",
        "L'accueil affiche désormais toutes vos listes.",
        "La mention « pris par » est masquée pour le moment.",
        "Une liste qu'aucun compte ne garde et qui n'a pas été modifiée depuis 90 jours est supprimée.",
      ],
    },
    en: {
      title: "Accounts are here",
      items: [
        "Create an account to find your lists on all your devices.",
        "The lists on this phone can be attached to your account.",
        "Change your first name, email and password from the profile.",
        "The home screen now shows all your lists.",
        "The \"taken by\" mention is hidden for now.",
        "A list that no account holds and that has not changed for 90 days is deleted.",
      ],
    },
  },
  {
    version: "2.0.0",
    date: "2026-12-02",
    fr: {
      title: "Nouvelle interface",
      items: [
        "Une liste se crée en un geste.",
        "Touchez un article pour le cocher, le crayon pour le modifier.",
        "Réordonnez les rayons en les faisant glisser.",
        "Les panneaux se ferment en les faisant glisser vers le bas.",
        "Le geste de retour ramène bien à l'accueil.",
      ],
    },
    en: {
      title: "New interface",
      items: [
        "A list is created in one tap.",
        "Tap an item to check it off, the pencil to edit it.",
        "Reorder aisles by dragging them.",
        "Sheets close when you swipe them down.",
        "The back gesture now returns to the home screen.",
      ],
    },
  },
];

export const LATEST_RELEASE = RELEASES[0].version;

/** Releases in the interface language, newest first. */
export const releases = () =>
  RELEASES.map((release) => ({
    version: release.version,
    date: release.date,
    ...(translations.htmlLang === "fr" ? release.fr : release.en),
  }));

/** Releases newer than the last one this person has read. */
export function isUnread(version, lastSeen) {
  if (!lastSeen) { return true; }
  const index = RELEASES.findIndex((r) => r.version === lastSeen);
  const own = RELEASES.findIndex((r) => r.version === version);
  return index === -1 || own < index;
}
