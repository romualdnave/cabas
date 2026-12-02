import { useState, useEffect, useRef, useMemo, useCallback } from "react";

import Icon from "./Icon";
import Modal from "./Modal";
import Avatars from "./Avatars";
import ItemRow from "./ItemRow";
import ItemSheet from "./ItemSheet";
import AisleSheet from "./AisleSheet";
import AisleChips from "./AisleChips";

import { prefs, readList, deleteList, watchList, writeList, account } from "../storage";
import { translations, formatDate, formatNames } from "../i18n";
import { HUES, HUE_KEYS } from "../consts";
import { uid } from "../helpers";

const PURGE_DELAY_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

// Realtime does the real work; this refresh is only a safety net in case a
// broadcast message is lost.
const REFRESH_MS = 20000;

const daysLeft = (timestamp) => Math.max(0, Math.ceil((timestamp - Date.now()) / 86400000));
/* ------------------------------------------------------------------ */
/* Screen: one list                                                    */
/* ------------------------------------------------------------------ */

export default function ListScreen({ slug, me, onBack, onTouch, onGone }) {
  const [list, setList] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ok | missing | purged | offline
  const [sync, setSync] = useState("");
  const listRef = useRef(null);
  const writingRef = useRef(false);
  const declinedRef = useRef(false);
  const channelRef = useRef(null);

  const [hideChecked, setHideChecked] = useState(false);
  const [showDone, setShowDone] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showAisles, setShowAisles] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [leaveError, setLeaveError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [adding, setAdding] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState("");
  const [copied, setCopied] = useState("");

  const [newName, setNewName] = useState("");
  const [newQty, setNewQty] = useState("");
  const [newCategoryId, setNewCategoryId] = useState("");

  /** Take a remote version if it is more recent than ours. */
  const adopt = useCallback((remote) => {
    const local = listRef.current;
    if (!remote || !local || remote.slug !== local.slug) { return; }
    const newer =
      (remote.rev || 0) > (local.rev || 0) ||
      ((remote.rev || 0) === (local.rev || 0) && (remote.updatedAt || 0) > (local.updatedAt || 0));
    if (!newer) { return; }
    listRef.current = remote;
    setList(remote);
    if (remote.items.length && remote.items.some((i) => !i.checked)) { declinedRef.current = false; }
  }, []);

  const commit = useCallback(async (next) => {
    listRef.current = next;
    setList(next);
    writingRef.current = true;
    setSync(translations.list.saving);
    try {
      const saved = await writeList(next);
      setSync("");
      // The database refused our revision, so its own is authoritative.
      if (saved && saved.rev !== next.rev) { adopt(saved); }
      else if (channelRef.current) { channelRef.current.push(next); }
    } catch {
      setSync(translations.list.saveFailed);
    } finally {
      writingRef.current = false;
    }
  }, [adopt]);

  const mutate = useCallback((change) => {
    const base = listRef.current;
    if (!base) { return; }
    const draft = change(structuredClone(base));
    if (!draft) { return; }
    draft.rev = (base.rev || 0) + 1;
    draft.updatedAt = Date.now();
    commit(draft);
    return draft;
  }, [commit]);

  /* load, and purge on the way in ------------------------------------ */
  useEffect(() => {
    let alive = true;
    (async () => {
      let loaded;
      try {
        loaded = await readList(slug);
      } catch {
        if (alive) { setStatus("offline"); }
        return;
      }
      if (!alive) { return; }
      // A list can vanish without going through this app: purged by the cron,
      // or deleted straight from the database. Either way, stop offering it.
      if (!loaded) { setStatus("missing"); onGone(slug); return; }
      if (loaded.purgeAt && Date.now() > loaded.purgeAt) {
        try { await deleteList(slug); } catch { /* the nightly job will get it */ }
        setStatus("purged");
        onGone(slug);
        return;
      }
      // Join as a member, with the same rights as whoever created the list.
      let next = loaded;
      if (!loaded.members.some((m) => m.id === me.id)) {
        next = {
          ...loaded,
          members: [...loaded.members, { id: me.id, name: me.name, joinedAt: Date.now() }],
          rev: (loaded.rev || 0) + 1,
          updatedAt: Date.now(),
        };
        writeList(next).catch(() => {});
      }
      listRef.current = next;
      setList(next);
      setNewCategoryId(next.categories[0] ? next.categories[0].id : "");
      setStatus("ok");
      // Signed in: opening a list adds it to the account's index.
      if (me.account) { account.join(slug).catch(() => {}); }
    })();
    return () => { alive = false; };
  }, [slug, me.id, me.name, me.account, onGone]);

  // Keeps the home screen summary (name, progress, members) current.
  useEffect(() => {
    if (list) { onTouch(list); }
  }, [list, onTouch]);

  /* realtime ---------------------------------------------------------- */
  useEffect(() => {
    if (status !== "ok") { return; }
    const channel = watchList(slug, adopt);
    channelRef.current = channel;
    return () => {
      channelRef.current = null;
      channel.close();
    };
  }, [slug, status, adopt]);

  /* safety net: periodic re-read, and one when the tab comes back ------ */
  useEffect(() => {
    if (status !== "ok") { return; }
    const refresh = async () => {
      if (writingRef.current || document.hidden) { return; }
      try {
        adopt(await readList(slug));
      } catch {
        /* network down: we will try again later */
      }
    };
    const timer = setInterval(refresh, REFRESH_MS);
    const onVisible = () => !document.hidden && refresh();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [slug, status, adopt]);

  /* checked-items visibility: a device preference, not list data -------- */
  useEffect(() => {
    prefs.get("hideChecked").then((saved) => { if (saved) { setHideChecked(true); } });
  }, []);

  const toggleHideChecked = () => {
    setHideChecked((previous) => {
      const next = !previous;
      prefs.set("hideChecked", next).catch(() => {});
      return next;
    });
  };


  /* actions ----------------------------------------------------------- */
  const locked = !!(list && list.completedAt);

  const addItem = (e) => {
    e.preventDefault();
    const name = newName.trim();
    if (!name || locked) { return; }
    mutate((draft) => {
      draft.items.push({
        id: uid(),
        name,
        qty: newQty.trim(),
        categoryId: newCategoryId || null,
        checked: false,
        checkedBy: null,
        addedBy: me.name,
        addedAt: Date.now(),
      });
      return draft;
    });
    declinedRef.current = false;
    setNewName("");
    setNewQty("");
  };

  const toggle = (id) => {
    const before = listRef.current;
    const wasAllChecked = before.items.length > 0 && before.items.every((i) => i.checked);
    const next = mutate((draft) => {
      const item = draft.items.find((i) => i.id === id);
      if (!item) { return null; }
      item.checked = !item.checked;
      item.checkedBy = item.checked ? me.name : null;
      return draft;
    });
    if (!next) { return; }
    const allChecked = next.items.length > 0 && next.items.every((i) => i.checked);
    // Only the person who ticked the last box is asked, and only on the
    // transition. Declining suppresses the prompt until the state breaks.
    if (!allChecked) { declinedRef.current = false; }
    if (allChecked && !wasAllChecked && !declinedRef.current) { setShowDone("auto"); }
  };

  const saveItem = (id, patch) => {
    mutate((draft) => {
      const target = draft.items.find((i) => i.id === id);
      if (target) { Object.assign(target, patch); }
      return draft;
    });
    setEditingId(null);
  };

  const deleteItem = (id) => {
    mutate((draft) => {
      draft.items = draft.items.filter((i) => i.id !== id);
      return draft;
    });
    setEditingId(null);
  };

  const complete = () => {
    const now = Date.now();
    mutate((draft) => {
      draft.completedAt = now;
      draft.purgeAt = now + PURGE_DELAY_MS;
      return draft;
    });
    setShowDone(false);
  };

  const declineDone = () => {
    if (showDone === "auto") { declinedRef.current = true; }
    setShowDone(false);
  };

  const reopen = () => mutate((draft) => {
    draft.completedAt = null;
    draft.purgeAt = null;
    return draft;
  });

  const rename = () => {
    if (titleDraft.trim() && titleDraft.trim() !== list.name) {
      mutate((draft) => { draft.name = titleDraft.trim(); return draft; });
    }
    setEditingTitle(false);
  };

  const startRename = () => {
    setTitleDraft(list.name);
    setEditingTitle(true);
  };

  const destroyNow = async () => {
    try {
      await deleteList(slug);
    } catch {
      setConfirmDelete(false);
      setSync(translations.list.deleteFailed);
      return;
    }
    setConfirmDelete(false);
    onBack(slug);
  };

  /**
   * Leaving is local-first (the list always disappears from this phone), but
   * the shared document should stop listing this person as a member. Best
   * effort: if the list is unreachable, the local removal still goes through.
   * The last member cannot leave: that would abandon the list with nobody on
   * it, and deleting it is the deliberate way to get rid of it.
   */
  const leave = async () => {
    const base = listRef.current;
    const others = base.members.filter((m) => m.id !== me.id);
    if (others.length === 0) {
      setLeaveError(translations.leave.lastMember(base.name));
      return;
    }
    const next = { ...base, members: others, rev: (base.rev || 0) + 1, updatedAt: Date.now() };
    try {
      await writeList(next);
      if (channelRef.current) { channelRef.current.push(next); }
      if (me.account) { await account.leave(slug); }
    } catch {
      /* offline: the local removal still goes through */
    }
    onBack(slug);
  };

  const shareLink = () => {
    const base = window.location.origin && window.location.origin !== "null"
      ? window.location.origin + window.location.pathname
      : "";
    return `${base}#/l/${slug}`;
  };

  const copy = async (text, tag) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(tag);
      setTimeout(() => setCopied(""), 2000);
    } catch { /* clipboard unavailable */ }
  };

  const sendLink = async () => {
    try {
      await navigator.share({ title: list.name, text: translations.share.text(slug), url: shareLink() });
    } catch { /* cancelled by the user */ }
  };

  const openFromMenu = (open) => () => {
    setShowMenu(false);
    open();
  };

  /* grouping ---------------------------------------------------------- */
  // Aisles in list order; inside an aisle, picked-up items sink to the bottom.
  const groups = useMemo(() => {
    if (!list) { return []; }
    const known = list.categories.map((category) => ({ category, items: [] }));
    const loose = { category: { id: null, name: translations.noAisle, color: "slate" }, items: [] };
    const byId = new Map(known.map((group) => [group.category.id, group]));
    for (const item of list.items) {
      const group = item.categoryId && byId.has(item.categoryId) ? byId.get(item.categoryId) : loose;
      group.items.push(item);
    }
    return [...known, loose]
      .map((group) => ({
        ...group,
        done: group.items.filter((i) => i.checked).length,
        total: group.items.length,
        shown: [
          ...group.items.filter((i) => !i.checked),
          ...(hideChecked ? [] : group.items.filter((i) => i.checked)),
        ],
      }))
      .filter((group) => group.shown.length > 0);
  }, [list, hideChecked]);

  /* render ------------------------------------------------------------ */
  const t = translations.list;

  if (status === "loading") {
    return (
      <div className="cabas-wrap">
        <div className="cabas-top" />
        <p className="cabas-pad" style={{ color: "var(--muted)" }}>{translations.loading}</p>
      </div>
    );
  }

  if (status === "offline" || status === "missing" || status === "purged") {
    const message = {
      offline: [translations.errors.unreachableTitle, translations.errors.unreachableBody],
      purged: [translations.errors.purgedTitle, translations.errors.purgedBody],
      missing: [translations.errors.missingTitle, translations.errors.missingBody],
    }[status];
    return (
      <div className="cabas-wrap">
        <div className="cabas-top">
          <button className="cabas-back" onClick={() => onBack()}>
            <Icon name="back" /> {t.backToLists}
          </button>
        </div>
        <div className="cabas-empty">
          <Icon name="basket" size={72} strokeWidth={1.3} />
          <h2>{message[0]}</h2>
          <p>{message[1]}</p>
        </div>
      </div>
    );
  }

  const total = list.items.length;
  const done = list.items.filter((i) => i.checked).length;
  const remaining = total - done;
  const alone = list.members.length === 1 && list.members[0].id === me.id;
  const editingItem = editingId && list.items.find((i) => i.id === editingId);
  const showAddExtras = adding || newName.length > 0;
  const syncFailed = sync && sync !== t.saving;

  return (
    <>
      <div className={"cabas-wrap" + (locked ? " cabas-locked" : "")}>
        <div className="cabas-top">
          <button className="cabas-back" onClick={() => onBack()}>
            <Icon name="back" /> {t.backToLists}
          </button>
          <div className="cabas-top-actions">
            {!locked && (
              <button className="cabas-pill" onClick={() => setShowShare(true)}>
                <Icon name="share" size={17} /> {t.share}
              </button>
            )}
            <button className="cabas-icon-btn" onClick={() => setShowMenu(true)} aria-label={t.menu}>
              <Icon name="more" />
            </button>
          </div>
        </div>

        <div className="cabas-title-row">
          {editingTitle ? (
            <input className="cabas-title-input" value={titleDraft} autoFocus maxLength={40}
              aria-label={t.rename}
              onChange={(e) => setTitleDraft(e.target.value)}
              onBlur={rename}
              onKeyDown={(e) => {
                if (e.key === "Enter") { e.currentTarget.blur(); }
                if (e.key === "Escape") { setEditingTitle(false); }
              }} />
          ) : locked ? (
            <h1 className="cabas-title">{list.name}</h1>
          ) : (
            <button className="cabas-title-btn" onClick={startRename} aria-label={t.rename}>
              <h1 className="cabas-title">{list.name}</h1>
              {total === 0 && <Icon name="pencil" />}
            </button>
          )}
        </div>

        <div className="cabas-meta">
          <Avatars members={list.members} />
          <span>{alone ? t.alone : formatNames(list.members.map((m) => m.name))}</span>
          {sync && <span className={"cabas-sync" + (syncFailed ? " is-error" : "")} role="status">{sync}</span>}
        </div>

        {total > 0 && !locked && (
          <div className="cabas-progress">
            <div className="row">
              <span><b>{remaining}</b>{t.toPick}</span>
              <span>{t.progress(done, total)}</span>
            </div>
            <div className="cabas-bar"><i style={{ width: `${(done / total) * 100}%` }} /></div>
          </div>
        )}

        {locked && (
          <div className="cabas-banner">
            <h3>{t.completedTitle(formatDate(list.completedAt))}</h3>
            <p>{t.completedBody(formatDate(list.purgeAt), daysLeft(list.purgeAt))}</p>
            <div className="acts">
              <button className="cabas-btn cabas-btn-primary cabas-btn-inline cabas-btn-small" onClick={reopen}>
                {t.reopen}
              </button>
              <button className="cabas-btn cabas-btn-danger-text cabas-btn-inline cabas-btn-small"
                onClick={() => setConfirmDelete(true)}>
                {t.deleteNow}
              </button>
            </div>
          </div>
        )}

        {total === 0 ? (
          <div className="cabas-empty">
            <Icon name="basket" size={72} strokeWidth={1.3} />
            <h2>{t.emptyTitle}</h2>
            <p>{t.emptyBlurb}</p>
            {alone && !locked && (
              <button className="cabas-btn cabas-btn-secondary cabas-btn-inline"
                onClick={() => setShowShare(true)}>
                <Icon name="share" /> {t.invite}
              </button>
            )}
          </div>
        ) : groups.length === 0 ? (
          <div className="cabas-empty">
            <h2>{t.allCheckedTitle}</h2>
            <p>{t.allCheckedBlurb}</p>
          </div>
        ) : (
          groups.map((group) => (
            <section className="cabas-aisle" key={group.category.id || "none"}>
              <div className="cabas-aisle-head">
                <span className="sq" style={{ background: HUES[group.category.color] || HUES.slate }} />
                <h2 className="nm">{group.category.name}</h2>
                <span className="ct">{group.done}/{group.total}</span>
              </div>
              <ul className="cabas-card cabas-items">
                {group.shown.map((item) => (
                  <ItemRow key={item.id} item={item} locked={locked}
                    onToggle={() => toggle(item.id)} onEdit={() => setEditingId(item.id)} />
                ))}
              </ul>
            </section>
          ))
        )}
      </div>

      {!locked && (
        <form className="cabas-add" onSubmit={addItem}
          onFocus={() => setAdding(true)}
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) { setAdding(false); } }}>
          <div className="cabas-add-inner">
            {showAddExtras && (
              <AisleChips categories={list.categories} value={newCategoryId}
                onChange={setNewCategoryId} scroll keepFocus />
            )}
            <div className="cabas-add-row">
              <input className="cabas-input name" value={newName} maxLength={60}
                placeholder={translations.item.addPlaceholder} aria-label={translations.item.addPlaceholder}
                enterKeyHint="done"
                onChange={(e) => setNewName(e.target.value)} />
              {showAddExtras && (
                <input className="cabas-input qty" value={newQty} maxLength={16}
                  placeholder={translations.item.quantityShort} aria-label={translations.item.quantity}
                  enterKeyHint="done"
                  onChange={(e) => setNewQty(e.target.value)} />
              )}
              <button type="submit" className="cabas-plus" disabled={!newName.trim()}
                onMouseDown={(e) => e.preventDefault()} aria-label={translations.item.add}>
                <Icon name="plus" size={22} strokeWidth={2.2} />
              </button>
            </div>
          </div>
        </form>
      )}

      {showMenu && (
        <Modal title={t.menu} onClose={() => setShowMenu(false)}>
          <ul className="cabas-menu">
            <li>
              <button className="cabas-menu-row" role="switch" aria-checked={hideChecked}
                onClick={toggleHideChecked}>
                <Icon name="eyeOff" /> {translations.menu.hideChecked}
                <span className="cabas-switch" aria-hidden="true" />
              </button>
            </li>
            {!locked && (
              <li>
                <button className="cabas-menu-row" onClick={openFromMenu(() => setShowAisles(true))}>
                  <Icon name="tag" /> {translations.menu.aisles}
                  <span className="r">{list.categories.length}</span>
                </button>
              </li>
            )}
            {!locked && (
              <li>
                <button className="cabas-menu-row" onClick={openFromMenu(startRename)}>
                  <Icon name="pencil" /> {translations.menu.rename}
                </button>
              </li>
            )}
            {!locked && total > 0 && (
              <li>
                <button className="cabas-menu-row" onClick={openFromMenu(() => setShowDone("manual"))}>
                  <Icon name="flag" /> {translations.menu.finish}
                </button>
              </li>
            )}
            <li>
              <button className="cabas-menu-row"
                onClick={openFromMenu(() => { setLeaveError(""); setConfirmLeave(true); })}>
                <Icon name="leave" /> {translations.menu.leave}
              </button>
            </li>
          </ul>
          <div className="cabas-menu-sep" />
          <button className="cabas-menu-row is-danger" onClick={openFromMenu(() => setConfirmDelete(true))}>
            <Icon name="trash" /> {translations.menu.remove}
          </button>
        </Modal>
      )}

      {editingItem && (
        <ItemSheet item={editingItem} categories={list.categories}
          onSave={(patch) => saveItem(editingItem.id, patch)}
          onDelete={() => deleteItem(editingItem.id)}
          onClose={() => setEditingId(null)} />
      )}

      {showShare && (
        <Modal title={translations.share.title} onClose={() => setShowShare(false)}>
          <h2>{translations.share.title}</h2>
          <p>{translations.share.blurb}</p>
          <button className="cabas-bigcode" onClick={() => copy(slug, "code")}>
            <span className="c">
              {copied === "code"
                ? translations.copied
                : slug.split("-").map((part, i) => (
                  <span key={i} style={{ color: "inherit" }}>{i > 0 && <span>-</span>}{part}</span>
                ))}
            </span>
            <span className="h">{translations.share.codeHint}</span>
          </button>
          <div className="cabas-stack">
            {typeof navigator !== "undefined" && navigator.share && (
              <button className="cabas-btn cabas-btn-primary" onClick={sendLink}>
                <Icon name="share" /> {translations.share.send}
              </button>
            )}
            <button className={"cabas-btn " + (navigator.share ? "cabas-btn-secondary" : "cabas-btn-primary")}
              onClick={() => copy(shareLink(), "link")}>
              <Icon name="link" /> {copied === "link" ? translations.copied : translations.share.copyLink}
            </button>
          </div>
        </Modal>
      )}

      {showDone && (
        <Modal variant="dialog" title={translations.done.title} onClose={declineDone}>
          <h2>{remaining === 0 ? translations.done.title : translations.done.titleEarly}</h2>
          <p>
            {remaining > 0 && translations.done.remaining(remaining)}
            {translations.done.body(slug, formatDate(Date.now() + PURGE_DELAY_MS))}
          </p>
          <div className="cabas-stack">
            <button className="cabas-btn cabas-btn-primary" onClick={complete}>
              {translations.done.confirm}
            </button>
            <button className="cabas-btn cabas-btn-text" onClick={declineDone}>
              {translations.done.later}
            </button>
          </div>
        </Modal>
      )}

      {showAisles && (
        <AisleSheet
          list={list}
          onClose={() => setShowAisles(false)}
          onAdd={(name) => mutate((draft) => {
            draft.categories.push({
              id: uid(),
              name,
              color: HUE_KEYS[draft.categories.length % HUE_KEYS.length],
            });
            return draft;
          })}
          onRename={(id, name) => mutate((draft) => {
            const category = draft.categories.find((c) => c.id === id);
            if (category) { category.name = name; }
            return draft;
          })}
          onRecolor={(id, color) => mutate((draft) => {
            const category = draft.categories.find((c) => c.id === id);
            if (category) { category.color = color; }
            return draft;
          })}
          onReorder={(ids) => mutate((draft) => {
            const rank = new Map(ids.map((id, i) => [id, i]));
            draft.categories.sort((a, b) => (rank.get(a.id) ?? 1e9) - (rank.get(b.id) ?? 1e9));
            return draft;
          })}
          onDelete={(id) => {
            mutate((draft) => {
              draft.categories = draft.categories.filter((c) => c.id !== id);
              draft.items = draft.items.map((item) =>
                item.categoryId === id ? { ...item, categoryId: null } : item);
              return draft;
            });
            if (newCategoryId === id) { setNewCategoryId(""); }
          }}
        />
      )}

      {confirmLeave && (
        <Modal variant="dialog" title={translations.leave.title} onClose={() => setConfirmLeave(false)}>
          <h2>{translations.leave.title}</h2>
          <p>{leaveError || translations.leave.body(list.name)}</p>
          <div className="cabas-stack">
            {leaveError ? (
              <button className="cabas-btn cabas-btn-danger"
                onClick={() => { setConfirmLeave(false); setConfirmDelete(true); }}>
                {translations.menu.remove}
              </button>
            ) : (
              <button className="cabas-btn cabas-btn-primary" onClick={leave}>
                {translations.leave.confirm}
              </button>
            )}
            <button className="cabas-btn cabas-btn-text" style={{ color: "var(--ink)" }}
              onClick={() => setConfirmLeave(false)}>
              {translations.cancel}
            </button>
          </div>
        </Modal>
      )}

      {confirmDelete && (
        <Modal variant="dialog" title={translations.destroy.title(list.name)} onClose={() => setConfirmDelete(false)}>
          <h2>{translations.destroy.title(list.name)}</h2>
          <p>{translations.destroy.body}</p>
          <div className="cabas-stack">
            <button className="cabas-btn cabas-btn-danger" onClick={destroyNow}>
              {translations.destroy.confirm}
            </button>
            <button className="cabas-btn cabas-btn-text" style={{ color: "var(--ink)" }}
              onClick={() => setConfirmDelete(false)}>
              {translations.cancel}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
