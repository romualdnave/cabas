import { useState } from "react";

import { translations, formatDate } from "../i18n";
import { readList } from "../storage";
import { initial } from "../helpers";
import Modal from "./Modal";
import Icon from "./Icon";
import Brand from "./Brand";
import Avatars from "./Avatars";

/* ------------------------------------------------------------------ */
/* Screen: home                                                        */
/* ------------------------------------------------------------------ */

/** Accepts a raw code, a hash route or a full URL, and returns the slug. */
const normalizeSlug = (input) =>
  input
    .trim()
    .toLowerCase()
    .replace(/^.*\/l\//, "")
    .replace(/^#\/?l\//, "")
    .replace(/[^a-z0-9-]/g, "");

/** Progress ring: an empty circle, a partial arc, or a ticked circle. */
function Ring({ entry }) {
  const total = entry.total || 0;
  const done = total - (entry.left ?? total);
  const finished = !!entry.completedAt || (total > 0 && done === total);
  const r = 15;
  const length = 2 * Math.PI * r;
  return (
    <svg className="cabas-ring" width="38" height="38" viewBox="0 0 38 38" aria-hidden="true">
      <circle cx="19" cy="19" r={r} fill="none" stroke={finished ? "var(--pen)" : "#E4DFD4"} strokeWidth="4" />
      {!finished && done > 0 && (
        <circle cx="19" cy="19" r={r} fill="none" stroke="var(--pen)" strokeWidth="4" strokeLinecap="round"
          strokeDasharray={`${(done / total) * length} ${length}`} transform="rotate(-90 19 19)" />
      )}
      {finished && (
        <path d="M13 19.5l4 3.8 8-8.8" fill="none" stroke="var(--pen)" strokeWidth="2.6"
          strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}

function describe(entry) {
  const t = translations.home;
  if (entry.completedAt && entry.purgeAt) { return t.finished(formatDate(entry.purgeAt)); }
  if (entry.total === undefined) { return entry.slug; } // cached before v2, not refreshed yet
  if (entry.total === 0) { return t.empty; }
  if (entry.left === 0) { return t.allTaken(entry.total); }
  if (entry.left === entry.total) { return t.count(entry.total); }
  return t.left(entry.left, entry.total);
}

/** Result of attaching guest lists to the account, shown once. */
function ClaimNotice({ result, busy, onClose, onRetry }) {
  const t = translations.attach;
  const n = result.names.length;
  return (
    <div className={"cabas-ack " + (result.ok ? "is-ok" : "is-warn")} role={result.ok ? "status" : "alert"}>
      <span className="mark" aria-hidden="true">{result.ok ? <Icon name="check" size={14} strokeWidth={2.8} /> : "!"}</span>
      <div className="tx">
        <h2>{result.ok ? t.okTitle(n) : t.failTitle(n)}</h2>
        <p>{result.names.join(", ")}. {result.ok ? t.okBody(n) : t.failBody(n)}</p>
        {!result.ok && (
          <button className="cabas-ack-retry" onClick={onRetry} disabled={busy}>{busy ? "…" : t.retry}</button>
        )}
      </div>
      <button className="cabas-ack-close" onClick={onClose} aria-label={translations.close}>
        <Icon name="x" size={18} />
      </button>
    </div>
  );
}

export default function Home({ me, recent, hasAccount, unreadNotes, onOpen, onCreate, onProfile, onSignUp,
  claimResult, claimBusy, onCloseClaim, onRetryClaim }) {
  const t = translations.home;
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [joining, setJoining] = useState(false);

  const create = async () => {
    setCreating(true);
    setCreateError("");
    try {
      await onCreate();
    } catch {
      setCreateError(t.createFailed);
      setCreating(false);
    }
  };

  return (
    <div className="cabas-wrap">
      <Brand>
        <button className="cabas-me" onClick={onProfile} aria-label={t.profile(me.name)}>
          {initial(me.name)}
          {unreadNotes && <span className="cabas-badge" aria-hidden="true" />}
        </button>
      </Brand>

      <h1 className="cabas-home-title">{t.title}</h1>
      <p className="cabas-home-sub">{t.greeting(me.name)}</p>
      {claimResult && (
        <ClaimNotice result={claimResult} busy={claimBusy} onClose={onCloseClaim} onRetry={onRetryClaim} />
      )}

      {recent.length > 0 ? (
        <ul className="cabas-card cabas-lists">
          {recent.map((entry) => (
            <li key={entry.slug}>
              <button className={"cabas-list-row" + (entry.completedAt ? " is-done" : "")}
                onClick={() => onOpen(entry.slug)}>
                <Ring entry={entry} />
                <span className="t">
                  <span className="n">{entry.name}</span>
                  <span className="m">{describe(entry)}</span>
                </span>
                {entry.members && <Avatars members={entry.members} />}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="cabas-home-empty">
          <p style={{ color: "var(--ink)", fontWeight: 600 }}>{t.emptyTitle}</p>
          <p>{t.emptyBody}</p>
        </div>
      )}

      {!hasAccount && (
        <p className="cabas-hint-line">
          <Icon name="cloud" />
          <span>
            {translations.offer.homeLine} ·{" "}
            <button className="cabas-link" onClick={onSignUp}>{translations.offer.homeLink}</button>
          </span>
        </p>
      )}

      <div className="cabas-dock">
        <div className="cabas-dock-inner">
          {createError && <p className="cabas-error" style={{ margin: "0 2px 10px" }}>{createError}</p>}
          <button className="cabas-btn cabas-btn-primary" onClick={create} disabled={creating}>
            <Icon name="plus" /> {creating ? "…" : t.newList}
          </button>
          <button className="cabas-btn cabas-btn-text" style={{ marginTop: 4 }}
            onClick={() => setJoining(true)}>
            {t.haveCode}
          </button>
        </div>
      </div>

      {joining && <JoinSheet onClose={() => setJoining(false)} onOpen={onOpen} />}
    </div>
  );
}

function JoinSheet({ onClose, onOpen }) {
  const t = translations.join;
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const join = async (e) => {
    e.preventDefault();
    const slug = normalizeSlug(code);
    if (!slug) { return; }
    setBusy(true);
    setError("");
    let found = null;
    try {
      found = await readList(slug);
    } catch {
      setBusy(false);
      setError(t.unreachable);
      return;
    }
    setBusy(false);
    if (!found) {
      setError(t.notFound);
      return;
    }
    onOpen(slug);
  };

  return (
    <Modal title={t.title} onClose={onClose}>
      <h2>{t.title}</h2>
      <p>{t.blurb}</p>
      <form onSubmit={join}>
        <label className="cabas-sr" htmlFor="cabas-code">{t.label}</label>
        <input id="cabas-code" className="cabas-input mono" value={code} autoFocus
          placeholder="lemon-cabin-204" autoCapitalize="none" autoCorrect="off" spellCheck="false"
          onChange={(e) => { setCode(e.target.value); setError(""); }} />
        {error && <p className="cabas-error" role="alert">{error}</p>}
        <button type="submit" className="cabas-btn cabas-btn-primary" style={{ marginTop: 16 }}
          disabled={busy || !code.trim()}>
          {busy ? "…" : t.open}
        </button>
      </form>
    </Modal>
  );
}
