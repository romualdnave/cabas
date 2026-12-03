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

  home: {
    title: "Your lists",
    greeting: (name) => `Hello ${name}.`,
    profile: (name) => `${name}, profile`,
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

  welcome: {
    title: ["One list,", "two phones."],
    steps: [
      "Create a shopping list.",
      "Send the link to the person you shop with.",
      "Each of you checks off what goes in the basket, live.",
    ],
    signUp: "Create an account",
    signIn: "Sign in",
    guest: "Continue without an account",
    pitch: "With an account, your lists follow you on all your devices.",
    expired: "Your session has expired. Sign in again to get your lists back.",
  },

  guestName: {
    title: "Your first name",
    label: "Your first name",
    placeholder: "Alex",
    hint: "Shown next to the lists you share. Nothing else is stored.",
    submit: "Continue",
  },

  offer: {
    title: "Find your lists everywhere.",
    body: (n) =>
      `Create an account and the ${n === 1 ? "list" : `${n} lists`} on this phone will be attached to it. You can then open ${n === 1 ? "it" : "them"} from any device.`,
    create: "Create my account",
    haveAccount: "I already have an account",
    later: "Later",
    homeLine: "Find your lists on all your devices",
    homeLink: "Create an account",
  },

  auth: {
    nameLabel: "First name",
    emailLabel: "Email",
    passwordLabel: "Password",
    passwordHint: "8 characters minimum",
    show: "Show password",
    hide: "Hide password",
    signUpTitle: "Create an account",
    signUpBlurb: "Your first name is visible to the people you share a list with.",
    signUpSubmit: "Create my account",
    haveAccount: "I already have an account",
    signInTitle: "Sign in",
    signInBlurb: "Get your lists back on this device.",
    signInSubmit: "Sign in",
    forgotLink: "Forgot your password?",
    noAccount: "Create an account",
    verifyTitle: "Check your email.",
    verifyBody: (email) => `We sent a code to ${email}. Type it below to activate your account. It is valid for 1 hour.`,
    verifyNote: "Meanwhile you carry on without an account: your lists stay on this phone and nothing is lost.",
    codeLabel: "Code received by email",
    verifySubmit: "Activate my account",
    resend: "Send the code again",
    resent: "Code sent again.",
    changeEmail: "Change the address",
    forgotTitle: "Forgot your password",
    forgotBlurb: "Type your email: we will send you a code to choose a new password.",
    forgotSend: "Send the code",
    forgotSent: (email) => `If an account exists for ${email}, a code is on its way. Check your spam folder too.`,
    newPasswordLabel: "New password",
    forgotSubmit: "Save and sign in",
  },

  authErrors: {
    invalidCredentials: "Wrong email or password.",
    notConfirmed: "This account is not activated yet: type the code received by email.",
    emailTaken: "An account already exists with this email. Sign in instead.",
    weakPassword: "Password too short: 8 characters minimum.",
    invalidEmail: "This email address is not valid.",
    badCode: "Wrong or expired code.",
    rateLimited: "Too many attempts. Wait a few minutes, then try again.",
    waitSeconds: (n) => `For security, wait ${n} ${n === 1 ? "second" : "seconds"} before asking for a new code.`,
    emailFailed: "The email could not be sent. Try again in a moment.",
    serverError: "The service ran into a problem. Try again in a moment.",
    nameRequired: "Type your first name.",
    samePassword: "The new password must differ from the current one.",
    wrongCurrent: "Current password is wrong.",
    offline: "The service isn't responding. Check your connection.",
    generic: "Something went wrong. Try again.",
  },

  claim: {
    title: (n) => `Attach ${n === 1 ? "1 list" : `${n} lists`} to your account?`,
    blurb: "This phone has lists opened without an account:",
    sole: "You are its only member",
    attachLine: "they will appear on every device where you are signed in.",
    skipLine: "they stay on this phone and come back when you sign out, but you will not see them while signed in.",
    attach: "Attach",
    skip: "Don't attach",
    sep: ": ",
  },

  profile: {
    back: "Lists",
    withAccount: "Your lists are saved to your account.",
    withoutAccount: "Without an account: your lists are only saved on this phone.",
    pitch: "With an account, your lists follow you on all your devices.",
    name: "First name",
    email: "Email",
    password: "Password",
    edit: "Edit",
    signOut: "Sign out",
    pendingEmail: (email) => `Waiting for confirmation: ${email}`,
    nameTitle: "Change your first name",
    nameHint: "It is updated in all your lists.",
    emailTitle: "Change your email",
    emailBlurb: "A code is sent to your current and to your new address. The change takes effect once both are typed.",
    newEmail: "New email",
    currentPassword: "Current password",
    emailSend: "Send the codes",
    codeCurrent: (email) => `Code sent to ${email}`,
    codeNew: (email) => `Code sent to ${email}`,
    emailConfirm: "Confirm",
    emailDone: "Email changed.",
    passwordTitle: "Change your password",
    newPassword: "New password",
    passwordDone: "Password changed.",
  },

  notes: {
    title: "What's new",
    blurb: "What changed in Cabas, release by release.",
    back: "Profile",
    newTag: "New",
    row: "What's new",
    unread: "unread",
  },

  attach: {
    okTitle: (n) => (n === 1 ? "1 list attached to your account" : `${n} lists attached to your account`),
    okBody: (n) => (n === 1 ? "It now follows you on all your devices." : "They now follow you on all your devices."),
    failTitle: (n) => (n === 1 ? "Your list could not be attached" : "Your lists could not be attached"),
    failBody: (n) => (n === 1 ? "It is kept on this phone: nothing is lost." : "They are kept on this phone: nothing is lost."),
    retry: "Try again",
  },

  errors: {
    unreachableTitle: "Database unreachable.",
    unreachableBody:
      "The list could not be loaded. Check your connection, then reload the page.",
    purgedTitle: "This list has been deleted.",
    purgedBody: "It was finished more than 48 hours ago. Its data is gone.",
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

  home: {
    title: "Vos listes",
    greeting: (name) => `Bonjour ${name}.`,
    profile: (name) => `${name}, profil`,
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

  welcome: {
    title: ["Une liste,", "deux téléphones."],
    steps: [
      "Créez une liste de courses.",
      "Envoyez le lien à la personne avec qui vous faites les courses.",
      "Chacun coche ce qu'il met dans le cabas, en direct.",
    ],
    signUp: "Créer un compte",
    signIn: "Se connecter",
    guest: "Continuer sans compte",
    pitch: "Avec un compte, vos listes vous suivent sur tous vos appareils.",
    expired: "Votre session a expiré. Reconnectez-vous pour retrouver vos listes.",
  },

  guestName: {
    title: "Votre prénom",
    label: "Votre prénom",
    placeholder: "Camille",
    hint: "Affiché à côté des listes que vous partagez. Rien d'autre n'est enregistré.",
    submit: "Continuer",
  },

  offer: {
    title: "Retrouvez vos listes partout.",
    body: (n) =>
      `Créez un compte et ${n === 1 ? "la liste" : `les ${n} listes`} de ce téléphone y ${n === 1 ? "sera rattachée" : "seront rattachées"}. Vous pourrez ${n === 1 ? "l'ouvrir" : "les ouvrir"} depuis n'importe quel appareil.`,
    create: "Créer mon compte",
    haveAccount: "J'ai déjà un compte",
    later: "Plus tard",
    homeLine: "Retrouvez vos listes sur tous vos appareils",
    homeLink: "Créer un compte",
  },

  auth: {
    nameLabel: "Prénom",
    emailLabel: "Email",
    passwordLabel: "Mot de passe",
    passwordHint: "8 caractères minimum",
    show: "Afficher le mot de passe",
    hide: "Masquer le mot de passe",
    signUpTitle: "Créer un compte",
    signUpBlurb: "Votre prénom est visible des personnes avec qui vous partagez une liste.",
    signUpSubmit: "Créer mon compte",
    haveAccount: "J'ai déjà un compte",
    signInTitle: "Se connecter",
    signInBlurb: "Retrouvez vos listes sur cet appareil.",
    signInSubmit: "Se connecter",
    forgotLink: "Mot de passe oublié ?",
    noAccount: "Créer un compte",
    verifyTitle: "Vérifiez vos emails.",
    verifyBody: (email) => `Nous avons envoyé un code à ${email}. Saisissez-le ci-dessous pour activer votre compte. Il est valable 1 heure.`,
    verifyNote: "En attendant, vous continuez sans compte : vos listes restent sur ce téléphone et rien n'est perdu.",
    codeLabel: "Code reçu par email",
    verifySubmit: "Activer mon compte",
    resend: "Renvoyer le code",
    resent: "Code renvoyé.",
    changeEmail: "Modifier l'adresse",
    forgotTitle: "Mot de passe oublié",
    forgotBlurb: "Saisissez votre email : nous vous enverrons un code pour choisir un nouveau mot de passe.",
    forgotSend: "Envoyer le code",
    forgotSent: (email) => `Si un compte existe pour ${email}, un code est en route. Pensez à vérifier vos spams.`,
    newPasswordLabel: "Nouveau mot de passe",
    forgotSubmit: "Enregistrer et me connecter",
  },

  authErrors: {
    invalidCredentials: "Email ou mot de passe incorrect.",
    notConfirmed: "Ce compte n'est pas encore activé : saisissez le code reçu par email.",
    emailTaken: "Un compte existe déjà avec cet email. Connectez-vous plutôt.",
    weakPassword: "Mot de passe trop court : 8 caractères minimum.",
    invalidEmail: "Cette adresse email n'est pas valide.",
    badCode: "Code incorrect ou expiré.",
    rateLimited: "Trop de tentatives. Patientez quelques minutes, puis réessayez.",
    waitSeconds: (n) => `Par sécurité, patientez ${n} ${n <= 1 ? "seconde" : "secondes"} avant de redemander un code.`,
    emailFailed: "L'email n'a pas pu être envoyé. Réessayez dans un instant.",
    serverError: "Le service a rencontré un problème. Réessayez dans un instant.",
    nameRequired: "Saisissez votre prénom.",
    samePassword: "Le nouveau mot de passe doit être différent de l'actuel.",
    wrongCurrent: "Mot de passe actuel incorrect.",
    offline: "Le service ne répond pas. Vérifiez votre connexion.",
    generic: "Une erreur est survenue. Réessayez.",
  },

  claim: {
    title: (n) => `Rattacher ${n === 1 ? "1 liste" : `${n} listes`} à votre compte ?`,
    blurb: "Ce téléphone contient des listes ouvertes sans compte :",
    sole: "Vous en êtes le seul membre",
    attachLine: "elles apparaîtront sur tous les appareils où vous êtes connecté.",
    skipLine: "elles restent sur ce téléphone et réapparaîtront quand vous vous déconnecterez, mais vous ne les verrez pas tant que vous êtes connecté.",
    attach: "Rattacher",
    skip: "Ne pas rattacher",
    sep: " : ",
  },

  profile: {
    back: "Listes",
    withAccount: "Vos listes sont enregistrées sur votre compte.",
    withoutAccount: "Sans compte : vos listes ne sont enregistrées que sur ce téléphone.",
    pitch: "Avec un compte, vos listes vous suivent sur tous vos appareils.",
    name: "Prénom",
    email: "Email",
    password: "Mot de passe",
    edit: "Modifier",
    signOut: "Se déconnecter",
    pendingEmail: (email) => `En attente de confirmation : ${email}`,
    nameTitle: "Modifier le prénom",
    nameHint: "Il est mis à jour dans toutes vos listes.",
    emailTitle: "Modifier l'email",
    emailBlurb: "Un code est envoyé à votre adresse actuelle et à la nouvelle. Le changement prend effet quand les deux sont saisis.",
    newEmail: "Nouvel email",
    currentPassword: "Mot de passe actuel",
    emailSend: "Envoyer les codes",
    codeCurrent: (email) => `Code envoyé à ${email}`,
    codeNew: (email) => `Code envoyé à ${email}`,
    emailConfirm: "Confirmer",
    emailDone: "Email modifié.",
    passwordTitle: "Modifier le mot de passe",
    newPassword: "Nouveau mot de passe",
    passwordDone: "Mot de passe modifié.",
  },

  notes: {
    title: "Nouveautés",
    blurb: "Ce qui a changé dans Cabas, version par version.",
    back: "Profil",
    newTag: "Nouveau",
    row: "Nouveautés",
    unread: "non lu",
  },

  attach: {
    okTitle: (n) => (n === 1 ? "1 liste rattachée à votre compte" : `${n} listes rattachées à votre compte`),
    okBody: (n) => (n === 1 ? "Elle vous suit maintenant sur tous vos appareils." : "Elles vous suivent maintenant sur tous vos appareils."),
    failTitle: (n) => (n === 1 ? "Votre liste n'a pas pu être rattachée" : "Vos listes n'ont pas pu être rattachées"),
    failBody: (n) => (n === 1 ? "Elle est gardée sur ce téléphone : rien n'est perdu." : "Elles sont gardées sur ce téléphone : rien n'est perdu."),
    retry: "Réessayer",
  },

  errors: {
    unreachableTitle: "Base injoignable.",
    unreachableBody:
      "La liste n'a pas pu être chargée. Vérifiez votre connexion, puis rechargez la page.",
    purgedTitle: "Cette liste a été supprimée.",
    purgedBody:
      "Elle avait été terminée il y a plus de 48 heures. Ses données sont effacées.",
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
