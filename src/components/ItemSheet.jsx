import { useState } from "react";

import Icon from "./Icon";
import Modal from "./Modal";
import AisleChips from "./AisleChips";
import { translations } from "../i18n";

/* ------------------------------------------------------------------ */
/* Edit one item                                                       */
/* ------------------------------------------------------------------ */

// The draft is taken once, when the sheet opens: a remote change arriving
// while someone types must not wipe what they are typing.
export default function ItemSheet({ item, categories, onSave, onDelete, onClose }) {
  const t = translations.item;
  const [name, setName] = useState(item.name);
  const [qty, setQty] = useState(item.qty || "");
  const [categoryId, setCategoryId] = useState(
    item.categoryId && categories.some((c) => c.id === item.categoryId) ? item.categoryId : ""
  );

  const save = (e) => {
    e.preventDefault();
    if (!name.trim()) { return; }
    onSave({ name: name.trim(), qty: qty.trim(), categoryId: categoryId || null });
  };

  return (
    <Modal title={t.editTitle} onClose={onClose}>
      <h2 style={{ marginBottom: 16 }}>{t.editTitle}</h2>
      <form onSubmit={save}>
        <div className="cabas-field">
          <label className="cabas-label" htmlFor="cabas-item-name">{t.nameLabel}</label>
          <input id="cabas-item-name" className="cabas-input" value={name} maxLength={60}
            onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="cabas-field">
          <label className="cabas-label" htmlFor="cabas-item-qty">{t.quantity}</label>
          <input id="cabas-item-qty" className="cabas-input" value={qty} maxLength={16}
            onChange={(e) => setQty(e.target.value)} />
        </div>
        <div className="cabas-field">
          <span className="cabas-label">{t.aisle}</span>
          <AisleChips categories={categories} value={categoryId} onChange={setCategoryId} />
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
          <button type="button" className="cabas-btn cabas-btn-danger-text cabas-btn-inline"
            onClick={onDelete}>
            <Icon name="trash" /> {translations.remove}
          </button>
          <button type="submit" className="cabas-btn cabas-btn-primary" style={{ flex: 1 }}
            disabled={!name.trim()}>
            {translations.save}
          </button>
        </div>
      </form>
    </Modal>
  );
}
