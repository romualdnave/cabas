import { useState, useRef, useEffect } from "react";

import Icon from "./Icon";
import Modal from "./Modal";

import { HUES, HUE_KEYS } from "../consts";
import { translations } from "../i18n";

/* ------------------------------------------------------------------ */
/* Aisle management                                                    */
/* ------------------------------------------------------------------ */

const sameOrder = (a, b) => a.length === b.length && a.every((id, i) => id === b[i]);

export default function AisleSheet({ list, onClose, onAdd, onRename, onRecolor, onDelete, onReorder }) {
  const t = translations.aisles;
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState("");
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [confirmId, setConfirmId] = useState(null);

  /* drag to reorder ---------------------------------------------------- */
  const ids = list.categories.map((c) => c.id);
  const [order, setOrder] = useState(ids);
  const [dragId, setDragId] = useState(null);
  const rows = useRef(new Map());
  const startOrder = useRef(null);

  // Follow remote changes, except in the middle of a drag.
  const idsKey = ids.join(",");
  useEffect(() => {
    if (!dragId) { setOrder(idsKey ? idsKey.split(",") : []); }
  }, [idsKey, dragId]);

  const byId = new Map(list.categories.map((c) => [c.id, c]));
  const shown = order.filter((id) => byId.has(id));

  const startDrag = (e, id) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    startOrder.current = shown;
    setEditingId(null);
    setDragId(id);
  };

  const moveDrag = (e) => {
    if (!dragId) { return; }
    const others = shown.filter((id) => id !== dragId);
    let index = 0;
    for (const id of others) {
      const el = rows.current.get(id);
      if (!el) { continue; }
      const rect = el.getBoundingClientRect();
      if (e.clientY > rect.top + rect.height / 2) { index += 1; }
    }
    const next = [...others.slice(0, index), dragId, ...others.slice(index)];
    if (!sameOrder(next, shown)) { setOrder(next); }
  };

  const endDrag = () => {
    if (!dragId) { return; }
    if (startOrder.current && !sameOrder(shown, startOrder.current)) { onReorder(shown); }
    startOrder.current = null;
    setDragId(null);
  };

  // Keyboard alternative: arrow keys on the handle move the aisle by one.
  const nudge = (e, id) => {
    const delta = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
    if (!delta) { return; }
    e.preventDefault();
    const from = shown.indexOf(id);
    const to = from + delta;
    if (to < 0 || to >= shown.length) { return; }
    const next = [...shown];
    next.splice(from, 1);
    next.splice(to, 0, id);
    setOrder(next);
    onReorder(next);
  };

  /* editing ------------------------------------------------------------ */
  const countIn = (id) => list.items.filter((i) => i.categoryId === id).length;

  const open = (c) => {
    if (editingId === c.id) { closeEditor(); return; }
    setEditingId(c.id);
    setDraft(c.name);
  };

  const closeEditor = () => {
    const current = byId.get(editingId);
    if (current && draft.trim() && draft.trim() !== current.name) { onRename(editingId, draft.trim()); }
    setEditingId(null);
  };

  const add = (e) => {
    e.preventDefault();
    if (!newName.trim()) { return; }
    onAdd(newName.trim());
    setNewName("");
  };

  return (
    <Modal title={t.title} onClose={() => { closeEditor(); onClose(); }}>
      <h2>{t.title}</h2>
      <p style={{ marginBottom: 10 }}>{t.blurb}</p>

      <ul className="cabas-aisles">
        {shown.map((id) => {
          const c = byId.get(id);
          return (
            <li key={id} ref={(el) => (el ? rows.current.set(id, el) : rows.current.delete(id))}
              className={dragId === id ? "is-dragging" : ""}>
              <div className="cabas-aisle-row">
                <button className="cabas-grip" data-own-gesture aria-label={t.move(c.name)}
                  onPointerDown={(e) => startDrag(e, id)} onPointerMove={moveDrag}
                  onPointerUp={endDrag} onPointerCancel={endDrag}
                  onKeyDown={(e) => nudge(e, id)}>
                  <Icon name="grip" strokeWidth={2.6} />
                </button>
                <button className="cabas-aisle-open" onClick={() => open(c)}
                  aria-expanded={editingId === id} aria-label={t.edit(c.name)}>
                  <span className="dot" style={{ background: HUES[c.color] || HUES.slate }} />
                  <span className="nm">{c.name}</span>
                  <span className="c">{countIn(id)}</span>
                </button>
              </div>

              {editingId === id && (
                <div className="cabas-aisle-editor">
                  <label className="cabas-sr" htmlFor="cabas-aisle-name">{t.nameLabel}</label>
                  <input id="cabas-aisle-name" className="cabas-input" value={draft} maxLength={28}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") { e.preventDefault(); closeEditor(); }
                    }} />
                  <div className="cabas-swatches">
                    {HUE_KEYS.map((hue) => (
                      <button key={hue} className="cabas-swatch" style={{ background: HUES[hue] }}
                        aria-pressed={c.color === hue} aria-label={t.colourNamed(hue)}
                        onClick={() => onRecolor(id, hue)} />
                    ))}
                  </div>
                  <div className="acts">
                    <button className="cabas-link is-danger" onClick={() => setConfirmId(id)}>
                      {t.removeAisle}
                    </button>
                    <button className="cabas-link" onClick={closeEditor}>{translations.ok}</button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {adding ? (
        <form className="cabas-add-aisle-form" onSubmit={add}>
          <label className="cabas-sr" htmlFor="cabas-new-aisle">{t.add}</label>
          <input id="cabas-new-aisle" className="cabas-input" value={newName} maxLength={28} autoFocus
            placeholder={t.addPlaceholder} onChange={(e) => setNewName(e.target.value)} />
          <button type="submit" className="cabas-btn cabas-btn-primary" disabled={!newName.trim()}>
            {t.addConfirm}
          </button>
        </form>
      ) : (
        <button className="cabas-add-aisle" onClick={() => { closeEditor(); setAdding(true); }}>
          <Icon name="plus" /> {t.add}
        </button>
      )}

      {confirmId && (
        <Modal variant="dialog" title={t.confirmTitle} onClose={() => setConfirmId(null)}>
          <h2>{t.confirmTitle}</h2>
          <p>{t.confirmBody(countIn(confirmId))}</p>
          <div className="cabas-stack">
            <button className="cabas-btn cabas-btn-danger"
              onClick={() => { onDelete(confirmId); setConfirmId(null); setEditingId(null); }}>
              {t.confirmDelete}
            </button>
            <button className="cabas-btn cabas-btn-text" style={{ color: "var(--ink)" }}
              onClick={() => setConfirmId(null)}>
              {t.keep}
            </button>
          </div>
        </Modal>
      )}
    </Modal>
  );
}
