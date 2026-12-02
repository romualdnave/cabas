import Modal from "./Modal";
import { translations } from "../i18n";

/* ------------------------------------------------------------------ */
/* After signing in on a device that has guest lists                   */
/* ------------------------------------------------------------------ */

// The person must choose knowing what each answer does, so both outcomes are
// spelled out, each list shows its code, and lists that nobody else holds
// are flagged.
export default function ClaimDialog({ items, busy, onAttach, onSkip }) {
  const t = translations.claim;
  return (
    <Modal variant="dialog" title={t.title(items.length)} onClose={() => {}}>
      <h2>{t.title(items.length)}</h2>
      <p style={{ marginBottom: 12 }}>{t.blurb}</p>
      <ul className="cabas-claim-list">
        {items.map((item) => (
          <li key={item.slug}>
            <span className="n">{item.name}</span>
            <span className="c">{item.slug}</span>
            {item.sole && <span className="w">⚠ {t.sole}</span>}
          </li>
        ))}
      </ul>
      <p className="cabas-claim-line"><b>{t.attach}</b>{t.sep}{t.attachLine}</p>
      <p className="cabas-claim-line" style={{ marginBottom: 18 }}><b>{t.skip}</b>{t.sep}{t.skipLine}</p>
      <div className="cabas-stack">
        <button className="cabas-btn cabas-btn-primary" onClick={onAttach} disabled={busy}>
          {busy ? "…" : t.attach}
        </button>
        <button className="cabas-btn cabas-btn-text" style={{ color: "var(--ink)" }} onClick={onSkip} disabled={busy}>
          {t.skip}
        </button>
      </div>
    </Modal>
  );
}
