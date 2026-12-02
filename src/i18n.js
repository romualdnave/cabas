/**
 * Minimal internationalisation: two dictionaries, picked once from the
 * browser locale. No library, no async loading, no language switcher — the
 * app is used by two people whose phones already know their language.
 *
 * Only user-facing strings live here. Everything else in the codebase,
 * including these keys, is English.
 *
 * Note that default aisle names are *data*, not interface: they are copied
 * into the list document when it is created. A list created in French keeps
 * its French aisle names for whoever opens it, which is what you want — both
 * people are looking at the same shelves.
 */

const en = {
  htmlLang: "en",
  dateLocale: "en-GB",
  defaultListName: (day) => `Groceries, ${day}`,
  defaultAisles: [
    "Fruit & veg",
    "Bakery",
    "Meat & fish",
    "Dairy",
    "Pantry",
    "Frozen",
    "Drinks",
    "Household",
  ],
  noAisle: "No aisle",
  loading: "Opening…",
  copied: "Copied",
  close: "Close",
  cancel: "Cancel",
  save: "Save",
  remove: "Delete",
  back: "Back",
  ok: "OK",

  onboarding: {
    title: ["One list,", "two phones."],
    steps: [
      "Create a shopping list.",
      "Send the link to the person you shop with.",
      "Each of you checks off what goes in the basket, live.",
    ],
    label: "Your first name",
    placeholder: "Alex",
    hint: "Shown next to the items you check off. Nothing else is stored.",
    submit: "Get started",
    renameTitle: "Change your name",
    renameSubmit: "Save",
  },

  home: {
    title: "Your lists",
    greeting: (name) => `Hello ${name}.`,
    changeName: (name) => `Signed in as ${name}. Change name`,
    newList: "New list",
    haveCode: "I have a list code",
    createFailed: "The list could not be created. Check your connection.",
    emptyTitle: "No lists yet.",
    emptyBody: "Create one, or open the one someone sent you.",
    left: (left, total) => `${left} left of ${total}`,
    count: (n) => (n === 1 ? "1 item" : `${n} items`),
    allTaken: (n) => `All ${n} picked up`,
    empty: "Empty",
    finished: (purgeOn) => `Finished · erased on ${purgeOn}`,
  },

  join: {
    title: "Join a list",
    blurb: "Type the code you were given, or paste the link.",
    label: "List code",
    open: "Open list",
    notFound: "No list has that code. Check the hyphens.",
    unreachable: "The database isn't responding. Try again in a moment.",
  },

  list: {
    backToLists: "Lists",
    share: "Share",
    menu: "List options",
    rename: "Rename list",
    toPick: "to pick up",
    progress: (done, total) => `${done} of ${total}`,
    alone: "Nobody else yet",
    saving: "Saving…",
    saveFailed: "Offline — not saved",
    deleteFailed: "Delete failed — database unreachable",
    emptyTitle: "The basket is empty.",
    emptyBlurb: "Add a first item at the bottom of the screen, then share the list.",
    invite: "Invite someone",
    allCheckedTitle: "Everything is picked up.",
    allCheckedBlurb: "Picked-up items are hidden. Show them again from the ⋯ menu.",
    completedTitle: (completedOn) => `List finished on ${completedOn}`,
    completedBody: (purgeOn, days) =>
      `It is read-only. The code and its data are erased on ${purgeOn}, in ${days} ${days === 1 ? "day" : "days"}.`,
    reopen: "Reopen",
    deleteNow: "Delete now",
  },

  menu: {
    hideChecked: "Hide picked-up items",
    aisles: "Aisles",
    rename: "Rename list",
    finish: "Finish list",
    leave: "Leave list",
    remove: "Delete list",
  },

  item: {
    check: (name) => `Check off ${name}`,
    uncheck: (name) => `Uncheck ${name}`,
    edit: (name) => `Edit ${name}`,
    takenBy: (name) => `taken by ${name}`,
    takenByYou: "taken by you",
    nameLabel: "Item",
    quantity: "Quantity",
    quantityShort: "Qty",
    addPlaceholder: "Add an item",
    add: "Add",
    aisle: "Aisle",
    editTitle: "Edit item",
  },

  aisles: {
    title: "Aisles",
    blurb: "In the order you walk through the shop. Drag the handle to reorder.",
    colourNamed: (hue) => `Colour ${hue}`,
    edit: (name) => `Edit ${name}`,
    move: (name) => `Move ${name}`,
    nameLabel: "Aisle name",
    add: "Add an aisle",
    addPlaceholder: "Baby, pet food…",
    addConfirm: "Add",
    removeAisle: "Delete aisle",
    confirmTitle: "Delete this aisle?",
    confirmBody: (count) =>
      count === 0
        ? "It disappears for everyone."
        : `${count} ${count === 1 ? "item moves" : "items move"} to “No aisle”. The aisle disappears for everyone.`,
    keep: "Keep aisle",
    confirmDelete: "Delete aisle",
  },

  share: {
    title: "Invite someone",
    blurb: "Whoever opens the link joins the list with the same rights as you.",
    codeHint: "Code to read out over the phone · tap to copy",
    send: "Send the link",
    copyLink: "Copy the link",
    text: (slug) => `Our list: ${slug}`,
  },

  done: {
    title: "Everything's in the basket.",
    titleEarly: "Finish the list?",
    remaining: (n) => `${n} ${n === 1 ? "item is" : "items are"} not picked up yet. `,
    body: (slug, purgeOn) =>
      `Finishing locks the list. The code ${slug} and all its data are erased on ${purgeOn}.`,
    confirm: "Finish list",
    later: "Not yet",
  },

  leave: {
    title: "Leave this list?",
    body: (name) =>
      `“${name}” is removed from this phone. It still exists for the others, and you can rejoin with its code.`,
    confirm: "Leave list",
    lastMember: (name) =>
      `You're the only member of “${name}”. Leaving would abandon it — delete it instead if you're done with it.`,
  },

  destroy: {
    title: (name) => `Delete “${name}”?`,
    body: "The list, its items and its aisles disappear right away, for everyone on it. This cannot be undone.",
    confirm: "Delete",
  },

  errors: {
    unreachableTitle: "Database unreachable.",
    unreachableBody:
      "The list could not be loaded. Check your connection, then reload the page.",
    purgedTitle: "This list has been deleted.",
    purgedBody: "It was finished more than 7 days ago. Its data is gone.",
    missingTitle: "This list does not exist.",
    missingBody: "The code may be wrong, or the list was deleted.",
  },

  config: {
    title: "The Supabase connection is missing.",
    blurb: (count) =>
      count > 1
        ? "The app cannot start without these variables:"
        : "The app cannot start without this variable:",
    devTitle: "In development",
    devBody:
      "Copy .env.example to .env, fill in the project URL and the anon key (Supabase dashboard, Project Settings → API), then restart the dev server.",
    prodTitle: "In production",
    prodBody:
      "These variables are read at build time, not at startup: set them with your host, then rebuild.",
  },
};

const fr = {
  htmlLang: "fr",
  dateLocale: "fr-FR",
  defaultListName: (day) => `Courses du ${day}`,
  defaultAisles: [
    "Fruits & légumes",
    "Boulangerie",
    "Boucherie & poisson",
    "Crèmerie",
    "Épicerie",
    "Surgelés",
    "Boissons",
    "Entretien & hygiène",
  ],
  noAisle: "Sans rayon",
  loading: "Ouverture…",
  copied: "Copié",
  close: "Fermer",
  cancel: "Annuler",
  save: "Enregistrer",
  remove: "Supprimer",
  back: "Retour",
  ok: "OK",

  onboarding: {
    title: ["Une liste,", "deux téléphones."],
    steps: [
      "Créez une liste de courses.",
      "Envoyez le lien à la personne avec qui vous faites les courses.",
      "Chacun coche ce qu'il met dans le cabas, en direct.",
    ],
    label: "Votre prénom",
    placeholder: "Camille",
    hint: "Affiché à côté des articles que vous cochez. Rien d'autre n'est enregistré.",
    submit: "Commencer",
    renameTitle: "Changer de prénom",
    renameSubmit: "Enregistrer",
  },

  home: {
    title: "Vos listes",
    greeting: (name) => `Bonjour ${name}.`,
    changeName: (name) => `Connecté en tant que ${name}. Changer de prénom`,
    newList: "Nouvelle liste",
    haveCode: "J'ai un code de liste",
    createFailed: "La liste n'a pas pu être créée. Vérifiez votre connexion.",
    emptyTitle: "Aucune liste pour l'instant.",
    emptyBody: "Créez-en une, ou ouvrez celle qu'on vous a envoyée.",
    left: (left, total) => `${left} ${left === 1 ? "restant" : "restants"} sur ${total}`,
    count: (n) => (n === 1 ? "1 article" : `${n} articles`),
    allTaken: (n) => (n === 1 ? "1 article pris" : `Les ${n} articles sont pris`),
    empty: "Vide",
    finished: (purgeOn) => `Terminée · effacée le ${purgeOn}`,
  },

  join: {
    title: "Rejoindre une liste",
    blurb: "Saisissez le code qu'on vous a transmis, ou collez le lien.",
    label: "Code de la liste",
    open: "Ouvrir la liste",
    notFound: "Aucune liste avec ce code. Vérifiez les tirets.",
    unreachable: "La base ne répond pas. Réessayez dans un instant.",
  },

  list: {
    backToLists: "Listes",
    share: "Partager",
    menu: "Options de la liste",
    rename: "Renommer la liste",
    toPick: "à prendre",
    progress: (done, total) => `${done} sur ${total}`,
    alone: "Personne d'autre pour l'instant",
    saving: "Enregistrement…",
    saveFailed: "Hors ligne — non enregistré",
    deleteFailed: "Suppression impossible — base injoignable",
    emptyTitle: "Le cabas est vide.",
    emptyBlurb: "Ajoutez un premier article en bas de l'écran, puis partagez la liste.",
    invite: "Inviter quelqu'un",
    allCheckedTitle: "Tout est pris.",
    allCheckedBlurb: "Les articles pris sont masqués. Réaffichez-les depuis le menu ⋯.",
    completedTitle: (completedOn) => `Liste terminée le ${completedOn}`,
    completedBody: (purgeOn, days) =>
      `Elle est en lecture seule. Le code et les données seront effacés le ${purgeOn}, dans ${days} ${days === 1 ? "jour" : "jours"}.`,
    reopen: "Rouvrir",
    deleteNow: "Supprimer maintenant",
  },

  menu: {
    hideChecked: "Masquer les articles pris",
    aisles: "Rayons",
    rename: "Renommer la liste",
    finish: "Terminer la liste",
    leave: "Quitter la liste",
    remove: "Supprimer la liste",
  },

  item: {
    check: (name) => `Cocher ${name}`,
    uncheck: (name) => `Décocher ${name}`,
    edit: (name) => `Modifier ${name}`,
    takenBy: (name) => `pris par ${name}`,
    takenByYou: "pris par vous",
    nameLabel: "Article",
    quantity: "Quantité",
    quantityShort: "Qté",
    addPlaceholder: "Ajouter un article",
    add: "Ajouter",
    aisle: "Rayon",
    editTitle: "Modifier l'article",
  },

  aisles: {
    title: "Rayons",
    blurb: "Dans l'ordre où vous parcourez le magasin. Faites glisser la poignée pour réordonner.",
    colourNamed: (hue) => `Couleur ${hue}`,
    edit: (name) => `Modifier ${name}`,
    move: (name) => `Déplacer ${name}`,
    nameLabel: "Nom du rayon",
    add: "Ajouter un rayon",
    addPlaceholder: "Bébé, animalerie…",
    addConfirm: "Ajouter",
    removeAisle: "Supprimer le rayon",
    confirmTitle: "Supprimer ce rayon ?",
    confirmBody: (count) =>
      count === 0
        ? "Il disparaîtra pour tout le monde."
        : `${count} ${count === 1 ? "article passera" : "articles passeront"} en « Sans rayon ». Le rayon disparaîtra pour tout le monde.`,
    keep: "Garder le rayon",
    confirmDelete: "Supprimer le rayon",
  },

  share: {
    title: "Inviter quelqu'un",
    blurb: "La personne qui ouvre le lien rejoint la liste avec les mêmes droits que vous.",
    codeHint: "Code à dicter par téléphone · touchez pour copier",
    send: "Envoyer le lien",
    copyLink: "Copier le lien",
    text: (slug) => `Notre liste : ${slug}`,
  },

  done: {
    title: "Tout est dans le cabas.",
    titleEarly: "Terminer la liste ?",
    remaining: (n) => `${n} ${n === 1 ? "article n'est pas encore pris" : "articles ne sont pas encore pris"}. `,
    body: (slug, purgeOn) =>
      `Terminer la liste la verrouille. Le code ${slug} et toutes ses données seront effacés le ${purgeOn}.`,
    confirm: "Terminer la liste",
    later: "Pas encore",
  },

  leave: {
    title: "Quitter cette liste ?",
    body: (name) =>
      `« ${name} » est retirée de ce téléphone. Elle continue d'exister pour les autres, et vous pourrez la rejoindre avec son code.`,
    confirm: "Quitter la liste",
    lastMember: (name) =>
      `Vous êtes la seule personne sur « ${name} ». La quitter l'abandonnerait : supprimez-la plutôt si vous n'en avez plus besoin.`,
  },

  destroy: {
    title: (name) => `Supprimer « ${name} » ?`,
    body: "La liste, ses articles et ses rayons disparaissent tout de suite, pour tous ses membres. Impossible d'annuler.",
    confirm: "Supprimer",
  },

  errors: {
    unreachableTitle: "Base injoignable.",
    unreachableBody:
      "La liste n'a pas pu être chargée. Vérifiez votre connexion, puis rechargez la page.",
    purgedTitle: "Cette liste a été supprimée.",
    purgedBody:
      "Elle avait été terminée il y a plus de 7 jours. Ses données sont effacées.",
    missingTitle: "Cette liste n'existe pas.",
    missingBody: "Le code est peut-être erroné, ou la liste a été supprimée.",
  },

  config: {
    title: "Il manque la connexion à Supabase.",
    blurb: (count) =>
      count > 1
        ? "L'application ne peut pas démarrer sans ces variables :"
        : "L'application ne peut pas démarrer sans cette variable :",
    devTitle: "En développement",
    devBody:
      "Copiez .env.example vers .env, renseignez l'URL du projet et la clé anon (tableau de bord Supabase, Project Settings → API), puis relancez le serveur de développement.",
    prodTitle: "En production",
    prodBody:
      "Ces variables sont lues au moment du build, pas au démarrage : définissez-les chez votre hébergeur, puis relancez le build.",
  },
};

const dictionaries = { en, fr };

/** Browser language, narrowed to a dictionary we actually ship. */
const locale =
  typeof navigator !== "undefined" && String(navigator.language || "").toLowerCase().startsWith("fr")
    ? "fr"
    : "en";

export const translations = dictionaries[locale];

/** Dates as people say them: "9 December" / "9 décembre". */
export const formatDate = (timestamp, withYear = false) =>
  new Date(timestamp).toLocaleDateString(translations.dateLocale, {
    day: "numeric",
    month: "long",
    ...(withYear ? { year: "numeric" } : {}),
  });

/** "Romu and Léa", "Romu, Léa et Max". */
export const formatNames = (names) =>
  typeof Intl !== "undefined" && Intl.ListFormat
    ? new Intl.ListFormat(translations.dateLocale, { type: "conjunction" }).format(names)
    : names.join(", ");
