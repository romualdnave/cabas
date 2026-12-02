/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

export const uid = () => Math.random().toString(36).slice(2, 10);

/** What the home screen needs to know about a list, cached on this device. */
export const summarize = (list) => ({
  slug: list.slug,
  name: list.name,
  total: list.items.length,
  left: list.items.filter((item) => !item.checked).length,
  completedAt: list.completedAt || null,
  purgeAt: list.purgeAt || null,
  members: list.members.map((m) => ({ id: m.id, name: m.name })),
});

export const initial = (name) => (name || "?").trim().slice(0, 1).toUpperCase();
