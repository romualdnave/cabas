import Check from "./Check";
import Icon from "./Icon";

import { translations } from "../i18n";

/* ------------------------------------------------------------------ */
/* One item row: the whole row checks it off, the pencil edits it      */
/* ------------------------------------------------------------------ */

// "Taken by <name>" is hidden for now: the name is copied at check time and
// would not follow a rename (see issue #10).
export default function ItemRow({ item, locked, onToggle, onEdit }) {
  const t = translations.item;
  return (
    <li className={"cabas-item" + (item.checked ? " is-done" : "")}>
      <button className="cabas-item-main" disabled={locked} onClick={onToggle}
        aria-pressed={item.checked}
        aria-label={item.checked ? t.uncheck(item.name) : t.check(item.name)}>
        <span className="cabas-check"><Check /></span>
        <span className="tx">
          <span className="nm">{item.name}</span>
        </span>
        {item.qty && <span className="q">{item.qty}</span>}
      </button>
      {!locked && (
        <button className="cabas-item-edit" onClick={onEdit} aria-label={t.edit(item.name)}>
          <Icon name="pencil" size={17} />
        </button>
      )}
    </li>
  );
}
