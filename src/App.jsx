import { useState, useEffect, useRef, useCallback } from "react";

import Home from "./components/Home";
import Misconfigured from "./components/Misconfigured";
import ListScreen from "./components/ListScreen";
import Profile from "./components/Profile";
import ClaimDialog from "./components/ClaimDialog";
import PatchNotes from "./components/PatchNotes";
import { LATEST_RELEASE, isUnread } from "./changelog";
import {
  Welcome, GuestName, UpdateOffer, SignUp, VerifyCode, SignIn, ForgotPassword,
} from "./components/AuthScreens";

import { prefs, readList, writeList, missingConfig, auth, account as accountApi, toAccount } from "./storage";
import { translations } from "./i18n";
import { uid, summarize } from "./helpers";

// Aisle names come from the locale, colours do not.
const DEFAULT_AISLE_COLORS = [
  "pea",
  "mustard",
  "tomato",
  "blueberry",
  "carrot",
  "mint",
  "aubergine",
  "slate",
];
// Slug vocabulary. Kept deliberately plain so it survives being read out over
// the phone, which is how most people will share a list.
const FIRST_WORDS = ["apple", "basil", "lemon", "olive", "saffron", "cumin", "cherry", "hazel", "mint", "tomato", "apricot", "rosemary"];
const SECOND_WORDS = ["butterfly", "comet", "lantern", "cabin", "wave", "cloud", "hummingbird", "syrup", "shelter", "garden", "fanfare", "compass"];

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const makeSlug = () =>
  `${pick(FIRST_WORDS)}-${pick(SECOND_WORDS)}-${Math.floor(100 + Math.random() * 900)}`;

/** Lists are created in one tap, named after the day; renaming comes later. */
const defaultName = () =>
  translations.defaultListName(
    new Date().toLocaleDateString(translations.dateLocale, { day: "numeric", month: "short" })
  );

function newList(author) {
  const now = Date.now();
  return {
    slug: makeSlug(),
    name: defaultName(),
    createdAt: now,
    updatedAt: now,
    rev: 1,
    completedAt: null,
    purgeAt: null,
    members: [{ id: author.id, name: author.name, joinedAt: now }],
    categories: translations.defaultAisles.map((name, i) => ({
      id: uid(),
      name,
      color: DEFAULT_AISLE_COLORS[i % DEFAULT_AISLE_COLORS.length],
    })),
    items: [],
  };
}

/* ------------------------------------------------------------------ */
/* Routes                                                              */
/* ------------------------------------------------------------------ */

// The URL decides which screen shows, so back and forward (including the iOS
// edge swipe) behave everywhere.
const ROUTES = {
  "": "home",
  profile: "profile",
  notes: "notes",
  name: "name",
  "sign-up": "signUp",
  "sign-in": "signIn",
  verify: "verify",
  "forgot-password": "forgot",
};
const AUTH_ROUTES = ["name", "signUp", "signIn", "verify", "forgot"];

function parseRoute() {
  const hash = window.location.hash.replace(/^#\/?/, "");
  const list = hash.match(/^l\/([a-z0-9-]+)/i);
  if (list) { return { name: "list", slug: list[1].toLowerCase() }; }
  return { name: ROUTES[hash] || "home" };
}

/* ------------------------------------------------------------------ */
/* Root                                                                */
/* ------------------------------------------------------------------ */

/*
 * Two kinds of people use the app:
 *  - a guest: `me` and the index of their lists live in localStorage, as
 *    before accounts existed;
 *  - an account: identity from Supabase Auth, list index from the database.
 * While an account is signed in, no guest data stays under `me`/`mylists`:
 * it was either attached to the account or set aside in `guestStash`, to be
 * put back at sign-out.
 */
export default function App() {
  const [ready, setReady] = useState(false);
  const [route, setRoute] = useState(parseRoute);
  const [account, setAccount] = useState(null);
  const [guest, setGuest] = useState(null);
  const [recent, setRecent] = useState([]);
  const [offered, setOffered] = useState(true);
  const [pending, setPending] = useState(null); // sign-up waiting for its code
  const [forgotEmail, setForgotEmail] = useState("");
  const [claim, setClaim] = useState(null);
  const [claimBusy, setClaimBusy] = useState(false);
  // Outcome of attaching guest lists, shown once on the home screen.
  const [claimResult, setClaimResult] = useState(null); // { ok, names }
  const claimShown = useRef(false);
  const [notice, setNotice] = useState("");
  const [guestSeen, setGuestSeen] = useState(null); // last patch notes read, guests
  const accountRef = useRef(null);
  const signingOut = useRef(false);
  accountRef.current = account;

  const me = account ? { id: account.id, name: account.name, account: true } : guest;
  const lastSeen = account ? account.lastSeenRelease : guestSeen;
  const unreadNotes = !!me && isUnread(LATEST_RELEASE, lastSeen);

  /* navigation -------------------------------------------------------- */
  const navigate = useCallback((path, { replace = false } = {}) => {
    const url = path ? `#/${path}` : window.location.pathname + window.location.search;
    if (replace) {
      window.history.replaceState(window.history.state, "", url);
    } else {
      window.history.pushState({ fromApp: true }, "", url);
    }
    setRoute(parseRoute());
  }, []);

  /** Back through an entry the app pushed; otherwise replace with home. */
  const goBack = useCallback(() => {
    if (window.history.state && window.history.state.fromApp) {
      window.history.back();
    } else {
      navigate("", { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    const follow = () => setRoute(parseRoute());
    window.addEventListener("popstate", follow);
    window.addEventListener("hashchange", follow);
    return () => {
      window.removeEventListener("popstate", follow);
      window.removeEventListener("hashchange", follow);
    };
  }, []);

  /* attach outcome card ------------------------------------------------- */
  const reportClaim = (ok, names) => {
    claimShown.current = false;
    setClaimResult({ ok, names });
  };

  // The card is shown once: it goes away when the person leaves the home
  // screen after having seen it (or closes it).
  useEffect(() => {
    if (!claimResult) { return; }
    if (route.name === "home") { claimShown.current = true; }
    else if (claimShown.current) { setClaimResult(null); }
  }, [route.name, claimResult]);

  /* list index ---------------------------------------------------------- */
  const setGuestLists = useCallback((update) => {
    setRecent((previous) => {
      const next = typeof update === "function" ? update(previous) : update;
      if (!accountRef.current) { prefs.set("mylists", next).catch(() => {}); }
      return next;
    });
  }, []);

  const loadAccountLists = useCallback(async () => {
    const id = accountRef.current && accountRef.current.id;
    try {
      const lists = (await accountApi.lists()).map(summarize);
      if (!accountRef.current || accountRef.current.id !== id) { return; }
      setRecent(lists);
      prefs.set("accountCache", { id, lists }).catch(() => {});
    } catch {
      /* offline: keep what is on screen */
    }
  }, []);

  /**
   * A guest's index is a local convenience that drifts as lists change or
   * vanish elsewhere. Refresh each summary once at start-up and drop what is
   * really gone; a network error is not proof of absence.
   */
  const refreshGuestLists = useCallback(async (entries) => {
    const checked = await Promise.all(entries.map(async (entry) => {
      try {
        const list = await readList(entry.slug);
        return list ? summarize(list) : null;
      } catch {
        return entry;
      }
    }));
    if (accountRef.current) { return; }
    setGuestLists(checked.filter(Boolean));
  }, [setGuestLists]);

  /** Called on every change of the open list, so the home screen stays current. */
  const remember = useCallback((list) => {
    setGuestLists((previous) => [summarize(list), ...previous.filter((e) => e.slug !== list.slug)]);
  }, [setGuestLists]);

  const forget = useCallback((slug) => {
    setGuestLists((previous) => previous.filter((e) => e.slug !== slug));
  }, [setGuestLists]);

  /* guest data around sign-in and sign-out ------------------------------ */
  const clearGuestData = () => {
    prefs.remove("me");
    prefs.remove("mylists");
  };

  const stashGuest = async (guestMe, guestLists) => {
    await prefs.set("guestStash", { me: guestMe, mylists: guestLists });
    clearGuestData();
  };

  const handleSignedOut = useCallback(async (unexpected) => {
    setAccount(null);
    setClaim(null);
    setClaimResult(null);
    prefs.remove("accountCache");
    const stash = await prefs.get("guestStash");
    if (stash && stash.me) {
      await prefs.set("me", stash.me);
      await prefs.set("mylists", stash.mylists || []);
      prefs.remove("guestStash");
      setGuest(stash.me);
      setRecent(stash.mylists || []);
    } else {
      clearGuestData();
      setGuest(null);
      setRecent([]);
    }
    setNotice(unexpected ? translations.welcome.expired : "");
    navigate("", { replace: true });
  }, [navigate]);

  /**
   * After any successful sign-in. A sign-up attaches the device's guest lists
   * straight away (the person just made the account on their own phone); a
   * sign-in asks, since the phone may be someone else's.
   */
  const finishAuth = useCallback(async (user, { autoClaim }) => {
    const acc = toAccount(user);
    const guestMe = await prefs.get("me");
    const guestLists = (await prefs.get("mylists")) || [];
    accountRef.current = acc;
    setAccount(acc);
    setGuest(null);
    // Lists attached without asking show straight away, before the round trip.
    setRecent(autoClaim ? guestLists : []);
    setNotice("");
    setPending(null);
    prefs.remove("pendingSignUp");
    prefs.set("accountOffered", true).catch(() => {});
    setOffered(true);

    if (guestMe && guestLists.length && autoClaim) {
      const names = guestLists.map((e) => e.name);
      try {
        await accountApi.claim(guestLists.map((e) => e.slug), guestMe.id, acc.name || guestMe.name);
        clearGuestData();
        reportClaim(true, names);
      } catch {
        await stashGuest(guestMe, guestLists); // nothing is lost: back at sign-out
        reportClaim(false, names);
      }
    } else if (guestMe && guestLists.length) {
      const items = (await Promise.all(guestLists.map(async (entry) => {
        try {
          const doc = await readList(entry.slug);
          if (!doc) { return null; }
          const others = (doc.members || []).filter((m) => m.id !== guestMe.id && m.id !== acc.id);
          return { slug: entry.slug, name: doc.name, sole: others.length === 0 };
        } catch {
          return { slug: entry.slug, name: entry.name, sole: false };
        }
      }))).filter(Boolean);
      if (items.length) {
        setClaim({ guestMe, guestLists, items });
      } else {
        await stashGuest(guestMe, []);
      }
    } else if (guestMe) {
      if (autoClaim) { clearGuestData(); } else { await stashGuest(guestMe, []); }
    }
    // A new account starts from what this device had read; a brand-new
    // person has nothing new to read.
    if (!acc.lastSeenRelease) {
      // "0" matches no release, so a guest who never opened the notes still
      // has them unread.
      const seen = (await prefs.get("lastSeenRelease")) || (guestMe ? "0" : LATEST_RELEASE);
      auth.update({ data: { lastSeenRelease: seen } })
        .then((user) => setAccount(toAccount(user)))
        .catch(() => {});
    }
    await loadAccountLists();
  }, [loadAccountLists]);

  const attach = async () => {
    setClaimBusy(true);
    const names = claim.items.map((item) => item.name);
    try {
      await accountApi.claim(claim.guestLists.map((e) => e.slug), claim.guestMe.id, account.name || claim.guestMe.name);
      clearGuestData();
      reportClaim(true, names);
    } catch {
      await stashGuest(claim.guestMe, claim.guestLists);
      reportClaim(false, names);
    }
    setClaim(null);
    setClaimBusy(false);
    loadAccountLists();
  };

  /** "Retry" on the failure card: attach what was set aside. */
  const retryClaim = async () => {
    const stash = await prefs.get("guestStash");
    if (!stash || !stash.me || !(stash.mylists || []).length || !accountRef.current) {
      setClaimResult(null);
      return;
    }
    setClaimBusy(true);
    try {
      await accountApi.claim(stash.mylists.map((e) => e.slug), stash.me.id, accountRef.current.name || stash.me.name);
      prefs.remove("guestStash");
      setClaimResult({ ok: true, names: stash.mylists.map((e) => e.name) });
      loadAccountLists();
    } catch {
      setClaimResult({ ok: false, names: stash.mylists.map((e) => e.name), retried: Date.now() });
    } finally {
      setClaimBusy(false);
    }
  };

  const skip = async () => {
    await stashGuest(claim.guestMe, claim.guestLists);
    setClaim(null);
  };

  /* start-up ------------------------------------------------------------ */
  useEffect(() => {
    if (missingConfig.length) { return; }
    (async () => {
      setOffered(!!(await prefs.get("accountOffered")));
      setGuestSeen(await prefs.get("lastSeenRelease"));
      setPending(await prefs.get("pendingSignUp"));
      let session = null;
      try { session = await auth.session(); } catch { /* treated as signed out */ }
      const cache = await prefs.get("accountCache");
      if (session && session.user) {
        const acc = toAccount(session.user);
        accountRef.current = acc;
        setAccount(acc);
        if (cache && cache.id === acc.id) { setRecent(cache.lists || []); }
        loadAccountLists();
      } else if (cache) {
        // Was signed in, and the session is gone (expired or revoked).
        await handleSignedOut(true);
      } else {
        const savedMe = await prefs.get("me");
        if (savedMe && savedMe.id) { setGuest(savedMe); }
        const savedLists = await prefs.get("mylists");
        if (Array.isArray(savedLists) && savedLists.length) {
          setRecent(savedLists);
          refreshGuestLists(savedLists);
        }
      }
      setReady(true);
    })();
  }, [loadAccountLists, refreshGuestLists, handleSignedOut]);

  /* auth events: sign-out (asked for or not) and account updates --------- */
  useEffect(() => {
    if (missingConfig.length) { return; }
    return auth.onChange((event, session) => {
      if (event === "SIGNED_OUT") {
        if (!accountRef.current) { return; }
        const unexpected = !signingOut.current;
        signingOut.current = false;
        // Let the auth client finish before touching anything else.
        setTimeout(() => handleSignedOut(unexpected), 0);
        return;
      }
      const current = accountRef.current;
      if (session && session.user && current && session.user.id === current.id) {
        setAccount(toAccount(session.user));
      }
    });
  }, [handleSignedOut]);

  // Signed in: the auth screens have nothing to do.
  useEffect(() => {
    if (ready && account && AUTH_ROUTES.includes(route.name)) { navigate("", { replace: true }); }
  }, [ready, account, route.name, navigate]);

  /* actions --------------------------------------------------------------- */
  const markOffered = () => {
    prefs.set("accountOffered", true).catch(() => {});
    setOffered(true);
  };

  const createGuest = (name) => {
    const person = { id: uid(), name };
    prefs.set("me", person).catch(() => {});
    setGuest(person);
    setNotice("");
    // Choosing "without an account" on the welcome screen answers the
    // question: the update offer is for people from before accounts existed.
    // Likewise, a new guest has no patch notes to catch up on.
    markOffered();
    prefs.set("lastSeenRelease", LATEST_RELEASE).catch(() => {});
    setGuestSeen(LATEST_RELEASE);
    goBack();
  };

  const createList = useCallback(async () => {
    let list = newList(me);
    // Slugs are random, so a collision is unlikely but not impossible.
    for (let attempt = 0; attempt < 5; attempt++) {
      let clash = null;
      try { clash = await readList(list.slug); } catch { break; }
      if (!clash) { break; }
      list = { ...list, slug: makeSlug() };
    }
    await writeList(list);
    remember(list);
    navigate(`l/${list.slug}`);
  }, [me, remember, navigate]);

  const rename = async (name) => {
    if (account) {
      const user = await auth.update({ data: { name } });
      setAccount(toAccount(user));
      await accountApi.rename(name);
      loadAccountLists();
      return;
    }
    const person = { ...guest, name };
    await prefs.set("me", person);
    setGuest(person);
    // A guest's name is copied into each list's members: update it there too.
    await Promise.all(recent.map(async (entry) => {
      try {
        const doc = await readList(entry.slug);
        if (!doc || !doc.members.some((m) => m.id === person.id && m.name !== name)) { return; }
        await writeList({
          ...doc,
          members: doc.members.map((m) => (m.id === person.id ? { ...m, name } : m)),
          rev: (doc.rev || 0) + 1,
          updatedAt: Date.now(),
        });
      } catch { /* offline: that list keeps the old name */ }
    }));
  };

  const markNotesRead = () => {
    if (!isUnread(LATEST_RELEASE, lastSeen)) { return; }
    if (account) {
      setAccount({ ...account, lastSeenRelease: LATEST_RELEASE });
      auth.update({ data: { lastSeenRelease: LATEST_RELEASE } }).catch(() => {});
    } else {
      prefs.set("lastSeenRelease", LATEST_RELEASE).catch(() => {});
      setGuestSeen(LATEST_RELEASE);
    }
  };

  // Opening the notes marks them read; the badge goes away.
  useEffect(() => {
    if (ready && me && route.name === "notes") { markNotesRead(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, route.name, !!me]);

  const signOut = async () => {
    signingOut.current = true;
    try {
      await auth.signOut();
    } catch {
      signingOut.current = false;
      handleSignedOut(false);
    }
  };

  /* render ---------------------------------------------------------------- */
  if (missingConfig.length) {
    return (
      <div className="cabas">
        <Misconfigured names={missingConfig} />
      </div>
    );
  }
  if (!ready) { return <div className="cabas" />; }

  const toSignUp = () => navigate("sign-up");
  const toSignIn = () => navigate("sign-in");
  let screen;

  switch (account ? "app" : route.name) {
    case "name":
      screen = <GuestName onBack={goBack} onDone={createGuest} />;
      break;
    case "signUp":
      screen = (
        <SignUp
          initial={{ name: (pending && pending.name) || (guest && guest.name) || "", email: (pending && pending.email) || "" }}
          onBack={goBack}
          onSignIn={() => navigate("sign-in", { replace: true })}
          onCodeSent={(email, name) => {
            const next = { email, name };
            prefs.set("pendingSignUp", next).catch(() => {});
            setPending(next);
            navigate("verify", { replace: true });
          }}
          onSignedIn={async (user) => { await finishAuth(user, { autoClaim: true }); goBack(); }}
        />
      );
      break;
    case "verify":
      screen = pending ? (
        <VerifyCode
          email={pending.email}
          onBack={goBack}
          onChangeEmail={() => navigate("sign-up", { replace: true })}
          onVerified={async (user) => { await finishAuth(user, { autoClaim: true }); goBack(); }}
        />
      ) : (
        <SignUp initial={{ name: (guest && guest.name) || "", email: "" }} onBack={goBack}
          onSignIn={() => navigate("sign-in", { replace: true })}
          onCodeSent={(email, name) => {
            const next = { email, name };
            prefs.set("pendingSignUp", next).catch(() => {});
            setPending(next);
          }}
          onSignedIn={async (user) => { await finishAuth(user, { autoClaim: true }); goBack(); }} />
      );
      break;
    case "signIn":
      screen = (
        <SignIn
          onBack={goBack}
          onSignUp={() => navigate("sign-up", { replace: true })}
          onForgot={(email) => { setForgotEmail(email); navigate("forgot-password"); }}
          onNeedsCode={(email) => {
            const next = { email, name: "" };
            prefs.set("pendingSignUp", next).catch(() => {});
            setPending(next);
            navigate("verify", { replace: true });
          }}
          onSignedIn={async (user) => { await finishAuth(user, { autoClaim: false }); goBack(); }}
        />
      );
      break;
    case "forgot":
      screen = (
        <ForgotPassword
          initialEmail={forgotEmail}
          onBack={goBack}
          onSignedIn={async (user) => { await finishAuth(user, { autoClaim: false }); navigate("", { replace: true }); }}
        />
      );
      break;
    default:
      if (!me) {
        screen = <Welcome notice={notice} onSignUp={toSignUp} onSignIn={toSignIn} onGuest={() => navigate("name")} />;
      } else if (route.name === "list") {
        screen = (
          <ListScreen key={route.slug} slug={route.slug} me={me}
            onBack={(removedSlug) => { if (removedSlug) { forget(removedSlug); } goBack(); }}
            onTouch={remember} onGone={forget} />
        );
      } else if (route.name === "notes") {
        screen = <PatchNotes lastSeen={lastSeen} onBack={goBack} />;
      } else if (route.name === "profile") {
        screen = (
          <Profile me={me} account={account} onBack={goBack} onRename={rename}
            unreadNotes={unreadNotes} onNotes={() => navigate("notes")}
            onSignUp={toSignUp} onSignIn={toSignIn} onSignOut={signOut}
            onAccountChange={(user) => user && setAccount(toAccount(user))} />
        );
      } else if (!account && !offered && recent.length > 0) {
        screen = (
          <UpdateOffer lists={recent}
            onCreate={() => { markOffered(); toSignUp(); }}
            onSignIn={() => { markOffered(); toSignIn(); }}
            onLater={markOffered} />
        );
      } else {
        screen = (
          <Home me={me} recent={recent} hasAccount={!!account} unreadNotes={unreadNotes}
            onOpen={(slug) => navigate(`l/${slug}`)} onCreate={createList}
            onProfile={() => navigate("profile")} onSignUp={toSignUp}
            claimResult={claimResult} claimBusy={claimBusy}
            onCloseClaim={() => setClaimResult(null)} onRetryClaim={retryClaim} />
        );
      }
  }

  return (
    <div className="cabas">
      {screen}
      {claim && <ClaimDialog items={claim.items} busy={claimBusy} onAttach={attach} onSkip={skip} />}
    </div>
  );
}
