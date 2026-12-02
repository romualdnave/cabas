import { useState, useEffect, useRef, useCallback } from "react";

import Onboarding from "./components/Onboarding";
import Home from "./components/Home";
import Misconfigured from "./components/Misconfigured";
import ListScreen from "./components/ListScreen";

import { prefs, readList, writeList, missingConfig } from "./storage";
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
/** The list a URL points at (`#/l/lemon-cabin-204`), or null for home. */
const slugFromHash = () => {
  const route = window.location.hash.match(/^#\/l\/([a-z0-9-]+)/i);
  return route ? route[1].toLowerCase() : null;
};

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
/* Root                                                                */
/* ------------------------------------------------------------------ */

export default function App() {
  const [me, setMe] = useState(null);
  const [ready, setReady] = useState(false);
  const [slug, setSlug] = useState(null);
  const [recent, setRecent] = useState([]);
  const [renaming, setRenaming] = useState(false);
  const idRef = useRef(null);

  /** Drops one entry from the locally cached list of recently opened lists. */
  const forget = useCallback((slug) => {
    setRecent((previous) => {
      const next = previous.filter((entry) => entry.slug !== slug);
      prefs.set("mylists", next).catch(() => {});
      return next;
    });
  }, []);

  /**
   * The cached list is a local convenience, so it drifts as soon as a list is
   * changed or removed elsewhere. Read each entry once at startup: refresh its
   * summary (progress shown on the home screen) and drop the ones that are
   * really gone. A network error is not proof of absence, so those stay.
   */
  const refreshRecent = useCallback(async (entries) => {
    const checked = await Promise.all(
      entries.map(async (entry) => {
        try {
          const list = await readList(entry.slug);
          return list ? summarize(list) : null;
        } catch {
          return entry;
        }
      })
    );
    const alive = checked.filter(Boolean);
    setRecent(alive);
    prefs.set("mylists", alive).catch(() => {});
  }, []);

  /* startup: identity, recent lists, and the #/l/slug route ---------- */
  useEffect(() => {
    (async () => {
      const savedMe = await prefs.get("me");
      if (savedMe && savedMe.id) {
        idRef.current = savedMe.id;
        setMe(savedMe);
      }
      const savedRecent = await prefs.get("mylists");
      if (Array.isArray(savedRecent) && savedRecent.length) {
        setRecent(savedRecent);
        refreshRecent(savedRecent);
      }
      setSlug(slugFromHash());
      setReady(true);
    })();
  }, [refreshRecent]);

  /*
   * The URL decides which screen shows. Back and forward (including the iOS
   * edge swipe) change the URL without going through the app, so follow it.
   */
  useEffect(() => {
    const follow = () => setSlug(slugFromHash());
    window.addEventListener("popstate", follow);
    window.addEventListener("hashchange", follow);
    return () => {
      window.removeEventListener("popstate", follow);
      window.removeEventListener("hashchange", follow);
    };
  }, []);

  /** Called on every change of the open list, so the home screen stays current. */
  const remember = useCallback((list) => {
    setRecent((previous) => {
      const next = [
        summarize(list),
        ...previous.filter((entry) => entry.slug !== list.slug),
      ].slice(0, 8);
      prefs.set("mylists", next).catch(() => {});
      return next;
    });
  }, []);

  // Entries pushed from home are marked, so "back" can really go back.
  const openList = useCallback((next) => {
    window.history.pushState({ cabas: "list", fromHome: true }, "", `#/l/${next}`);
    setSlug(next);
  }, []);

  /**
   * Returning home pops the list off the history when the app pushed it, so
   * repeated back gestures walk back instead of cycling. A list opened from a
   * shared link has no home entry behind it: replace it rather than push one.
   */
  const backHome = useCallback((removedSlug) => {
    if (removedSlug) { forget(removedSlug); }
    setSlug(null);
    if (window.history.state && window.history.state.fromHome) {
      window.history.back();
    } else {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, [forget]);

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
    openList(list.slug);
  }, [me, remember, openList]);

  const saveMe = (name) => {
    if (!idRef.current) { idRef.current = uid(); }
    const person = { id: idRef.current, name };
    setMe(person);
    setRenaming(false);
    prefs.set("me", person).catch(() => {});
  };

  if (missingConfig.length) {
    return (
      <div className="cabas">
        <Misconfigured names={missingConfig} />
      </div>
    );
  }

  return (
    <div className="cabas">
      {!ready ? null : !me || renaming ? (
        <Onboarding initialName={renaming ? me.name : ""} onDone={saveMe}
          onCancel={renaming ? () => setRenaming(false) : null} />
      ) : slug ? (
        <ListScreen key={slug} slug={slug} me={me} onBack={backHome} onTouch={remember} onGone={forget} />
      ) : (
        <Home me={me} recent={recent} onOpen={openList} onCreate={createList}
          onChangeName={() => setRenaming(true)} />
      )}
    </div>
  );
}
