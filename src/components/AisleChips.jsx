import { translations } from "../i18n";
import { HUES } from "../consts";

/**
 * Aisle picker as a row of coloured chips, including "No aisle".
 * `keepFocus` stops the chips from stealing focus from a text field, so the
 * keyboard stays up while picking an aisle.
 */
export default function AisleChips({ categories, value, onChange, scroll = false, keepFocus = false }) {
  const options = [...categories, { id: "", name: translations.noAisle, color: "slate" }];
  return (
    <div className={"cabas-chips" + (scroll ? " is-scroll" : "")} role="group"
      aria-label={translations.item.aisle}>
      {options.map((c) => (
        <button key={c.id || "none"} type="button" className="cabas-chip"
          aria-pressed={(value || "") === c.id}
          onMouseDown={keepFocus ? (e) => e.preventDefault() : undefined}
          onClick={() => onChange(c.id)}>
          <span className="d" style={{ background: HUES[c.color] || HUES.slate }} />
          {c.name}
        </button>
      ))}
    </div>
  );
}
