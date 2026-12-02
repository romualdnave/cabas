import { useState } from "react";

import Icon from "./Icon";
import Modal from "./Modal";
import { Field, PasswordInput, CodeInput } from "./AuthScreens";
import { translations } from "../i18n";
import { auth } from "../storage";
import { authMessage, isEmail, MIN_PASSWORD, CODE_MIN } from "../authErrors";
import { initial } from "../helpers";
import { LATEST_RELEASE } from "../changelog";

/* ------------------------------------------------------------------ */
/* Screen: profile, with or without an account                         */
/* ------------------------------------------------------------------ */

export default function Profile({ me, account, unreadNotes, onNotes, onBack, onRename, onSignUp, onSignIn, onSignOut, onAccountChange }) {
  const t = translations.profile;
  const [sheet, setSheet] = useState(null); // name | email | password
  const [done, setDone] = useState("");

  const closeWith = (message) => {
    setSheet(null);
    setDone(message || "");
  };

  return (
    <div className="cabas-wrap">
      <div className="cabas-top">
        <button className="cabas-back" onClick={onBack}><Icon name="back" /> {t.back}</button>
      </div>

      <div className={"cabas-bigav" + (account ? "" : " is-guest")} aria-hidden="true">{initial(me.name)}</div>
      <h1 className="cabas-profile-name">{me.name}</h1>
      <p className="cabas-profile-sub">{account ? t.withAccount : t.withoutAccount}</p>
      {done && <p className="cabas-profile-done" role="status">{done}</p>}

      <ul className="cabas-card cabas-rows">
        <li>
          <span className="t"><span className="k">{t.name}</span><span className="v">{me.name}</span></span>
          <button className="cabas-link" onClick={() => setSheet("name")} aria-label={`${t.edit} ${t.name}`}>{t.edit}</button>
        </li>
        {account && (
          <li>
            <span className="t">
              <span className="k">{t.email}</span>
              <span className="v">{account.email}</span>
              {account.newEmail && <span className="p">{t.pendingEmail(account.newEmail)}</span>}
            </span>
            <button className="cabas-link" onClick={() => setSheet("email")} aria-label={`${t.edit} ${t.email}`}>{t.edit}</button>
          </li>
        )}
        {account && (
          <li>
            <span className="t"><span className="k">{t.password}</span><span className="v">••••••••</span></span>
            <button className="cabas-link" onClick={() => setSheet("password")} aria-label={`${t.edit} ${t.password}`}>{t.edit}</button>
          </li>
        )}
      </ul>

      <ul className="cabas-card cabas-rows" style={{ marginTop: 16 }}>
        <li>
          <button className="cabas-menu-row" onClick={onNotes}>
            <Icon name="flag" /> {translations.notes.row}
            {unreadNotes && <span className="cabas-dot" aria-label={translations.notes.unread} />}
            <span className="ver">{LATEST_RELEASE}</span>
            <Icon name="chevron" size={18} />
          </button>
        </li>
      </ul>

      {account ? (
        <ul className="cabas-card cabas-rows" style={{ marginTop: 16 }}>
          <li>
            <button className="cabas-menu-row is-danger" onClick={onSignOut}>
              <Icon name="leave" /> {t.signOut}
            </button>
          </li>
        </ul>
      ) : (
        <div className="cabas-pad" style={{ marginTop: 20 }}>
          <p className="cabas-note" style={{ marginBottom: 14 }}>{t.pitch}</p>
          <div className="cabas-stack">
            <button className="cabas-btn cabas-btn-primary" onClick={onSignUp}>{translations.welcome.signUp}</button>
            <button className="cabas-btn cabas-btn-secondary" onClick={onSignIn}>{translations.welcome.signIn}</button>
          </div>
        </div>
      )}

      {sheet === "name" && (
        <NameSheet current={me.name} onClose={() => setSheet(null)}
          onSave={async (name) => { await onRename(name); closeWith(""); }} />
      )}
      {sheet === "email" && account && (
        <EmailSheet account={account} onClose={() => setSheet(null)}
          onChanged={(user) => { onAccountChange(user); }}
          onDone={() => closeWith(t.emailDone)} />
      )}
      {sheet === "password" && account && (
        <PasswordSheet account={account} onClose={() => setSheet(null)} onDone={() => closeWith(t.passwordDone)} />
      )}
    </div>
  );
}

function useSheetAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async (action) => {
    if (busy) { return; }
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (err) {
      setError(typeof err === "string" ? err : authMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, run };
}

/** Re-authenticates with the current password before a sensitive change. */
async function checkPassword(email, password) {
  try {
    await auth.signIn(email, password);
  } catch (err) {
    if (err && err.code === "invalid_credentials") { throw translations.authErrors.wrongCurrent; }
    throw err;
  }
}

function NameSheet({ current, onSave, onClose }) {
  const t = translations.profile;
  const [name, setName] = useState(current);
  const { busy, error, run } = useSheetAction();
  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      if (!name.trim()) { throw translations.authErrors.nameRequired; }
      await onSave(name.trim());
    });
  };
  return (
    <Modal title={t.nameTitle} onClose={onClose}>
      <h2>{t.nameTitle}</h2>
      <p>{t.nameHint}</p>
      <form onSubmit={submit}>
        <label className="cabas-sr" htmlFor="pf-name">{t.name}</label>
        <input id="pf-name" className="cabas-input" value={name} maxLength={24} autoFocus
          autoComplete="given-name" onChange={(e) => setName(e.target.value)} />
        {error && <p className="cabas-error" role="alert">{error}</p>}
        <button type="submit" className="cabas-btn cabas-btn-primary" style={{ marginTop: 20 }}
          disabled={busy || !name.trim() || name.trim() === current}>
          {busy ? "…" : translations.save}
        </button>
      </form>
    </Modal>
  );
}

function EmailSheet({ account, onChanged, onDone, onClose }) {
  const t = translations.profile;
  const [newEmail, setNewEmail] = useState("");
  const [password, setPassword] = useState("");
  const [sent, setSent] = useState(false);
  const [codeCurrent, setCodeCurrent] = useState("");
  const [codeNew, setCodeNew] = useState("");
  // Each code works once: remember which ones went through, so a retry
  // after a typo in the second one does not replay the first.
  const [okCurrent, setOkCurrent] = useState(false);
  const [okNew, setOkNew] = useState(false);
  const { busy, error, run } = useSheetAction();

  const send = (e) => {
    e.preventDefault();
    run(async () => {
      if (!isEmail(newEmail)) { throw translations.authErrors.invalidEmail; }
      await checkPassword(account.email, password);
      const user = await auth.update({ email: newEmail.trim() });
      onChanged(user);
      setSent(true);
    });
  };

  const confirm = (e) => {
    e.preventDefault();
    run(async () => {
      let user = null;
      // The first code only gets a message back: there is no user until both
      // addresses are confirmed.
      const userOf = (data) => (data && data.user && data.user.id ? data.user : null);
      if (!okCurrent) {
        user = userOf(await auth.verify(account.email, codeCurrent, "email_change")) || user;
        setOkCurrent(true);
      }
      if (!okNew) {
        user = userOf(await auth.verify(newEmail.trim(), codeNew, "email_change")) || user;
        setOkNew(true);
      }
      if (user) { onChanged(user); }
      onDone();
    });
  };

  return (
    <Modal title={t.emailTitle} onClose={onClose}>
      <h2>{t.emailTitle}</h2>
      <p>{t.emailBlurb}</p>
      {!sent ? (
        <form onSubmit={send} noValidate>
          <Field id="pf-email" label={t.newEmail}>
            <input id="pf-email" className="cabas-input" type="email" value={newEmail} autoFocus
              autoComplete="email" autoCapitalize="none" onChange={(e) => setNewEmail(e.target.value)} />
          </Field>
          <Field id="pf-email-pwd" label={t.currentPassword}>
            <PasswordInput id="pf-email-pwd" value={password} onChange={setPassword} autoComplete="current-password" />
          </Field>
          {error && <p className="cabas-error" role="alert">{error}</p>}
          <button type="submit" className="cabas-btn cabas-btn-primary" style={{ marginTop: 20 }}
            disabled={busy || !newEmail || !password}>
            {busy ? "…" : t.emailSend}
          </button>
        </form>
      ) : (
        <form onSubmit={confirm}>
          <Field id="pf-code-current" label={t.codeCurrent(account.email)}>
            {okCurrent ? <p className="cabas-hint">✓</p>
              : <CodeInput id="pf-code-current" value={codeCurrent} onChange={setCodeCurrent} autoFocus />}
          </Field>
          <Field id="pf-code-new" label={t.codeNew(newEmail.trim())}>
            {okNew ? <p className="cabas-hint">✓</p>
              : <CodeInput id="pf-code-new" value={codeNew} onChange={setCodeNew} />}
          </Field>
          {error && <p className="cabas-error" role="alert">{error}</p>}
          <button type="submit" className="cabas-btn cabas-btn-primary" style={{ marginTop: 20 }}
            disabled={busy || (!okCurrent && codeCurrent.length < CODE_MIN) || (!okNew && codeNew.length < CODE_MIN)}>
            {busy ? "…" : t.emailConfirm}
          </button>
        </form>
      )}
    </Modal>
  );
}

function PasswordSheet({ account, onDone, onClose }) {
  const t = translations.profile;
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const { busy, error, run } = useSheetAction();
  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      if (next.length < MIN_PASSWORD) { throw translations.authErrors.weakPassword; }
      await checkPassword(account.email, current);
      await auth.update({ password: next });
      onDone();
    });
  };
  return (
    <Modal title={t.passwordTitle} onClose={onClose}>
      <h2 style={{ marginBottom: 14 }}>{t.passwordTitle}</h2>
      <form onSubmit={submit} noValidate>
        <Field id="pf-pwd-current" label={t.currentPassword}>
          <PasswordInput id="pf-pwd-current" value={current} onChange={setCurrent} autoComplete="current-password" autoFocus />
        </Field>
        <Field id="pf-pwd-new" label={t.newPassword}>
          <PasswordInput id="pf-pwd-new" value={next} onChange={setNext} autoComplete="new-password"
            placeholder={translations.auth.passwordHint} />
        </Field>
        {error && <p className="cabas-error" role="alert">{error}</p>}
        <button type="submit" className="cabas-btn cabas-btn-primary" style={{ marginTop: 20 }}
          disabled={busy || !current || !next}>
          {busy ? "…" : translations.save}
        </button>
      </form>
    </Modal>
  );
}

