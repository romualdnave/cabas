import { createClient } from "@supabase/supabase-js";

/**
 * Two clearly separate spaces:
 *
 *  - `prefs`  : local to the browser (a guest's first name and list index).
 *               Never shared, never sent to Supabase.
 *  - accounts : optional, through Supabase Auth (see below).
 *  - lists    : shared between the people who hold the slug. Everything goes
 *               through three SQL functions (see supabase/schema.sql); the
 *               table itself is not reachable with the anon key, which is
 *               public since it ships inside the bundle.
 */

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

/**
 * Variables missing from the build. We deliberately do not throw here: that
 * would stop the module before React mounts, leaving the user with a blank
 * page. The interface shows a configuration screen instead.
 */
export const missingConfig = [
  url ? null : "VITE_SUPABASE_URL",
  key ? null : "VITE_SUPABASE_ANON_KEY",
].filter(Boolean);

const supabase = missingConfig.length ? null : createClient(url, key);

function client() {
  if (!supabase) { throw new Error(`Missing configuration: ${missingConfig.join(", ")}`); }
  return supabase;
}

/* ---------- accounts --------------------------------------------------
 *
 * Accounts are optional. A guest keeps a random id and the index of their
 * lists in localStorage, as before. A signed-in user's id is auth.uid(), and
 * the index of their lists lives in the database (`memberships`), so it
 * follows them from one device to another. Every confirmation goes through a
 * 6-digit code typed in the app rather than a link, so it works whichever
 * device the email is read on.
 * ----------------------------------------------------------------------- */

/** The bits of a Supabase user the app uses. */
export function toAccount(user) {
  if (!user) { return null; }
  const meta = user.user_metadata || {};
  return {
    id: user.id,
    name: meta.name || "",
    email: user.email || "",
    newEmail: user.new_email || "",
    lastSeenRelease: meta.lastSeenRelease || null,
  };
}

async function authCall(promise) {
  const { data, error } = await promise;
  if (error) { throw error; }
  return data;
}

export const auth = {
  async session() {
    const { data } = await client().auth.getSession();
    return data.session;
  },
  /** Calls back with (event, session) on every auth change; returns an unsubscribe. */
  onChange(callback) {
    const { data } = client().auth.onAuthStateChange((event, session) => callback(event, session));
    return () => data.subscription.unsubscribe();
  },
  signUp(email, password, name, locale) {
    return authCall(client().auth.signUp({ email, password, options: { data: { name, locale } } }));
  },
  /** type: "signup" | "recovery" | "email_change" */
  verify(email, token, type) {
    return authCall(client().auth.verifyOtp({ email, token, type }));
  },
  resendSignup(email) {
    return authCall(client().auth.resend({ type: "signup", email }));
  },
  signIn(email, password) {
    return authCall(client().auth.signInWithPassword({ email, password }));
  },
  sendRecovery(email) {
    return authCall(client().auth.resetPasswordForEmail(email));
  },
  /** { email } starts an email change, { password } sets it, { data } merges metadata. */
  async update(attributes) {
    return (await authCall(client().auth.updateUser(attributes))).user;
  },
  /** This device only: other devices stay signed in. */
  async signOut() {
    await client().auth.signOut({ scope: "local" });
  },
};

async function rpc(name, args) {
  const { data, error } = await client().rpc(name, args);
  if (error) { throw error; }
  return data;
}

export const account = {
  async lists() {
    const docs = await rpc("my_lists");
    return Array.isArray(docs) ? docs : [];
  },
  join: (slug) => rpc("join_list", { p_slug: slug }),
  leave: (slug) => rpc("leave_list", { p_slug: slug }),
  claim: (slugs, guestId, name) =>
    rpc("claim_lists", { p_slugs: slugs, p_guest_id: guestId, p_name: name }),
  rename: (name) => rpc("rename_me", { p_name: name }),
};

/* ---------- local preferences --------------------------------------- */

export const prefs = {
  async get(name) {
    try {
      const raw = localStorage.getItem(`cabas:${name}`);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  remove(name) {
    try { localStorage.removeItem(`cabas:${name}`); } catch { /* ignore */ }
  },
  async set(name, value) {
    try {
      localStorage.setItem(`cabas:${name}`, JSON.stringify(value));
    } catch {
      /* private browsing or full quota: carry on without persisting */
    }
  },
};

/* ---------- lists ---------------------------------------------------- */

export async function readList(slug) {
  const { data, error } = await client().rpc("get_list", { p_slug: slug });
  if (error) { throw error; }
  return data ?? null;
}

/** Returns the authoritative document: ours, or the stored one if it is newer. */
export async function writeList(list) {
  const { data, error } = await client().rpc("save_list", { p_slug: list.slug, p_doc: list });
  if (error) { throw error; }
  return data ?? list;
}

export async function deleteList(slug) {
  const { error } = await client().rpc("delete_list", { p_slug: slug });
  if (error) { throw error; }
}

/**
 * Realtime channel for one list. Each device broadcasts the document right
 * after saving it, and the other receives it within a second without querying
 * the database. The channel name is the slug, which is already the list's
 * only secret.
 */
export function watchList(slug, onDocument) {
  const channel = client()
    .channel(`list:${slug}`)
    .on("broadcast", { event: "doc" }, ({ payload }) => onDocument(payload))
    .subscribe();

  return {
    push(doc) {
      channel.send({ type: "broadcast", event: "doc", payload: doc }).catch(() => {
        /* channel not ready yet: the periodic refresh will catch up */
      });
    },
    close() {
      client().removeChannel(channel);
    },
  };
}
