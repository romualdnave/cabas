import { useState } from "react";

import Brand from "./Brand";
import Icon from "./Icon";
import { translations } from "../i18n";
import { auth } from "../storage";
import { authMessage, isEmail, MIN_PASSWORD, CODE_MIN, CODE_MAX } from "../authErrors";

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

function Screen({ onBack, title, blurb, icon, centered, children, actions, notice }) {
  return (
    <div className={"cabas-wrap cabas-screen" + (centered ? " is-centered" : "")}>
      {onBack ? (
        <div className="cabas-top">
          <button className="cabas-back" onClick={onBack}>
            <Icon name="back" /> {translations.back}
          </button>
        </div>
      ) : (
        <Brand />
      )}
      {notice && <p className="cabas-toast" role="status">{notice}</p>}
      {icon && <span className="cabas-hero-icon"><Icon name={icon} size={64} strokeWidth={1.4} /></span>}
      {title && <h1 className="cabas-screen-title">{title}</h1>}
      {blurb && <p className="cabas-screen-blurb">{blurb}</p>}
      {children}
      {actions && <div className="cabas-screen-actions">{actions}</div>}
    </div>
  );
}

export function PasswordInput({ id, value, onChange, autoComplete, placeholder, autoFocus }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="cabas-pwd">
      <input id={id} className="cabas-input" type={visible ? "text" : "password"} value={value}
        autoComplete={autoComplete} placeholder={placeholder} autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)} />
      <button type="button" onClick={() => setVisible(!visible)}
        aria-label={visible ? translations.auth.hide : translations.auth.show} aria-pressed={visible}>
        <Icon name={visible ? "eyeOff" : "eye"} />
      </button>
    </div>
  );
}

export function CodeInput({ id, value, onChange, autoFocus }) {
  return (
    <input id={id} className="cabas-input cabas-code-input" value={value} autoFocus={autoFocus}
      inputMode="numeric" autoComplete="one-time-code" maxLength={CODE_MAX} placeholder="••••••"
      onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, CODE_MAX))} />
  );
}

export function Field({ id, label, children }) {
  return (
    <div className="cabas-field">
      <label className="cabas-label" htmlFor={id}>{label}</label>
      {children}
    </div>
  );
}

/** Runs an async action with a busy flag and a translated error. */
function useAction() {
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
  return { busy, error, setError, run };
}

/* ------------------------------------------------------------------ */
/* Welcome: first launch, and after signing out                        */
/* ------------------------------------------------------------------ */

export function Welcome({ notice, onSignUp, onSignIn, onGuest }) {
  const t = translations.welcome;
  return (
    <Screen notice={notice} actions={
      <div className="cabas-stack">
        <button className="cabas-btn cabas-btn-primary" onClick={notice ? onSignIn : onSignUp}>
          {notice ? t.signIn : t.signUp}
        </button>
        <button className="cabas-btn cabas-btn-secondary" onClick={notice ? onSignUp : onSignIn}>
          {notice ? t.signUp : t.signIn}
        </button>
        <button className="cabas-btn cabas-btn-text" onClick={onGuest}>{t.guest}</button>
        <p className="cabas-hint" style={{ textAlign: "center" }}>{t.pitch}</p>
      </div>
    }>
      <h1 className="cabas-welcome-title">{t.title[0]}<br />{t.title[1]}</h1>
      {!notice && (
        <ol className="cabas-steps">
          {t.steps.map((step, i) => <li key={i}><b>{i + 1}</b><span>{step}</span></li>)}
        </ol>
      )}
    </Screen>
  );
}

/* ------------------------------------------------------------------ */
/* Guest: just a first name                                            */
/* ------------------------------------------------------------------ */

export function GuestName({ onBack, onDone }) {
  const t = translations.guestName;
  const [name, setName] = useState("");
  const submit = (e) => {
    e.preventDefault();
    if (name.trim()) { onDone(name.trim()); }
  };
  return (
    <form onSubmit={submit}>
      <Screen onBack={onBack} title={t.title} actions={
        <button type="submit" className="cabas-btn cabas-btn-primary" disabled={!name.trim()}>{t.submit}</button>
      }>
        <div className="cabas-screen-body">
          <label className="cabas-sr" htmlFor="cabas-name">{t.label}</label>
          <input id="cabas-name" className="cabas-input" value={name} autoFocus maxLength={24}
            autoComplete="given-name" placeholder={t.placeholder} onChange={(e) => setName(e.target.value)} />
          <p className="cabas-hint">{t.hint}</p>
        </div>
      </Screen>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Shown once to guests who already have lists                         */
/* ------------------------------------------------------------------ */

export function UpdateOffer({ lists, onCreate, onSignIn, onLater }) {
  const t = translations.offer;
  return (
    <Screen centered icon="cloud" title={t.title} blurb={t.body(lists.length)} actions={
      <div className="cabas-stack">
        <button className="cabas-btn cabas-btn-primary" onClick={onCreate}>{t.create}</button>
        <button className="cabas-btn cabas-btn-secondary" onClick={onSignIn}>{t.haveAccount}</button>
        <button className="cabas-btn cabas-btn-text" style={{ color: "var(--ink)" }} onClick={onLater}>{t.later}</button>
      </div>
    }>
      <ul className="cabas-mini-lists">
        {lists.slice(0, 4).map((entry) => (
          <li key={entry.slug}><Icon name="basket" size={18} /> {entry.name}</li>
        ))}
        {lists.length > 4 && <li className="more">+ {lists.length - 4}</li>}
      </ul>
    </Screen>
  );
}

/* ------------------------------------------------------------------ */
/* Sign up                                                             */
/* ------------------------------------------------------------------ */

export function SignUp({ initial, onBack, onCodeSent, onSignedIn, onSignIn }) {
  const t = translations.auth;
  const [name, setName] = useState(initial.name || "");
  const [email, setEmail] = useState(initial.email || "");
  const [password, setPassword] = useState("");
  const { busy, error, run } = useAction();

  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      if (!name.trim()) { throw translations.authErrors.nameRequired; }
      if (!isEmail(email)) { throw translations.authErrors.invalidEmail; }
      if (password.length < MIN_PASSWORD) { throw translations.authErrors.weakPassword; }
      const data = await auth.signUp(email.trim(), password, name.trim(), translations.htmlLang);
      // An address that already has an account comes back with no identity
      // and no email sent: say so rather than wait for a code that never comes.
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        throw translations.authErrors.emailTaken;
      }
      if (data.session) { onSignedIn(data.session.user); return; }
      onCodeSent(email.trim(), name.trim());
    });
  };

  return (
    <form onSubmit={submit} noValidate>
      <Screen onBack={onBack} title={t.signUpTitle} blurb={t.signUpBlurb} actions={
        <>
          <button type="submit" className="cabas-btn cabas-btn-primary" disabled={busy}>
            {busy ? "…" : t.signUpSubmit}
          </button>
          <button type="button" className="cabas-btn cabas-btn-text" onClick={onSignIn}>{t.haveAccount}</button>
        </>
      }>
        <div className="cabas-screen-body">
          <Field id="su-name" label={t.nameLabel}>
            <input id="su-name" className="cabas-input" value={name} maxLength={24} autoComplete="given-name"
              onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field id="su-email" label={t.emailLabel}>
            <input id="su-email" className="cabas-input" type="email" value={email} autoComplete="email"
              autoCapitalize="none" onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field id="su-password" label={t.passwordLabel}>
            <PasswordInput id="su-password" value={password} onChange={setPassword}
              autoComplete="new-password" placeholder={t.passwordHint} />
          </Field>
          {error && <p className="cabas-error" role="alert">{error}</p>}
        </div>
      </Screen>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Sign-up code                                                        */
/* ------------------------------------------------------------------ */

export function VerifyCode({ email, onBack, onVerified, onChangeEmail }) {
  const t = translations.auth;
  const [code, setCode] = useState("");
  const [info, setInfo] = useState("");
  const { busy, error, run } = useAction();

  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      setInfo("");
      const data = await auth.verify(email, code, "signup");
      onVerified(data.user || (data.session && data.session.user));
    });
  };
  const resend = () => run(async () => {
    setInfo("");
    await auth.resendSignup(email);
    setInfo(t.resent);
  });

  return (
    <form onSubmit={submit}>
      <Screen onBack={onBack} centered icon="mail" title={t.verifyTitle} blurb={t.verifyBody(email)} actions={
        <>
          <button type="submit" className="cabas-btn cabas-btn-primary" disabled={busy || code.length < CODE_MIN}>
            {busy ? "…" : t.verifySubmit}
          </button>
          <div className="cabas-row-links">
            <button type="button" className="cabas-link" onClick={resend} disabled={busy}>{t.resend}</button>
            <button type="button" className="cabas-link" onClick={onChangeEmail}>{t.changeEmail}</button>
          </div>
        </>
      }>
        <div className="cabas-screen-body">
          <label className="cabas-sr" htmlFor="verify-code">{t.codeLabel}</label>
          <CodeInput id="verify-code" value={code} onChange={setCode} autoFocus />
          {error && <p className="cabas-error" role="alert">{error}</p>}
          {info && <p className="cabas-hint" role="status">{info}</p>}
          <p className="cabas-note" style={{ marginTop: 18 }}>{t.verifyNote}</p>
        </div>
      </Screen>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Sign in                                                             */
/* ------------------------------------------------------------------ */

export function SignIn({ onBack, onSignedIn, onForgot, onSignUp, onNeedsCode }) {
  const t = translations.auth;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { busy, error, run } = useAction();

  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      if (!isEmail(email)) { throw translations.authErrors.invalidEmail; }
      try {
        const data = await auth.signIn(email.trim(), password);
        onSignedIn(data.user);
      } catch (err) {
        // Signed up but never typed the code: send a fresh one and go there.
        if (err && err.code === "email_not_confirmed") {
          await auth.resendSignup(email.trim()).catch(() => {});
          onNeedsCode(email.trim());
          return;
        }
        throw err;
      }
    });
  };

  return (
    <form onSubmit={submit} noValidate>
      <Screen onBack={onBack} title={t.signInTitle} blurb={t.signInBlurb} actions={
        <>
          <button type="submit" className="cabas-btn cabas-btn-primary" disabled={busy || !email || !password}>
            {busy ? "…" : t.signInSubmit}
          </button>
          <button type="button" className="cabas-btn cabas-btn-text" onClick={onSignUp}>{t.noAccount}</button>
        </>
      }>
        <div className="cabas-screen-body">
          <Field id="si-email" label={t.emailLabel}>
            <input id="si-email" className="cabas-input" type="email" value={email} autoComplete="email"
              autoCapitalize="none" onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field id="si-password" label={t.passwordLabel}>
            <PasswordInput id="si-password" value={password} onChange={setPassword} autoComplete="current-password" />
          </Field>
          {error && <p className="cabas-error" role="alert">{error}</p>}
          <button type="button" className="cabas-link" style={{ marginTop: 14 }}
            onClick={() => onForgot(email.trim())}>{t.forgotLink}</button>
        </div>
      </Screen>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Forgotten password: email, then code and new password               */
/* ------------------------------------------------------------------ */

export function ForgotPassword({ initialEmail, onBack, onSignedIn }) {
  const t = translations.auth;
  const [email, setEmail] = useState(initialEmail || "");
  const [sentTo, setSentTo] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const { busy, error, run } = useAction();

  const send = (e) => {
    if (e) { e.preventDefault(); }
    run(async () => {
      if (!isEmail(email)) { throw translations.authErrors.invalidEmail; }
      await auth.sendRecovery(email.trim());
      setSentTo(email.trim());
    });
  };

  const save = (e) => {
    e.preventDefault();
    run(async () => {
      if (password.length < MIN_PASSWORD) { throw translations.authErrors.weakPassword; }
      const data = await auth.verify(sentTo, code, "recovery");
      const user = await auth.update({ password });
      onSignedIn(user || data.user);
    });
  };

  if (!sentTo) {
    return (
      <form onSubmit={send} noValidate>
        <Screen onBack={onBack} title={t.forgotTitle} blurb={t.forgotBlurb} actions={
          <button type="submit" className="cabas-btn cabas-btn-primary" disabled={busy || !email}>
            {busy ? "…" : t.forgotSend}
          </button>
        }>
          <div className="cabas-screen-body">
            <Field id="fp-email" label={t.emailLabel}>
              <input id="fp-email" className="cabas-input" type="email" value={email} autoComplete="email"
                autoCapitalize="none" autoFocus onChange={(e) => setEmail(e.target.value)} />
            </Field>
            {error && <p className="cabas-error" role="alert">{error}</p>}
          </div>
        </Screen>
      </form>
    );
  }

  return (
    <form onSubmit={save} noValidate>
      <Screen onBack={onBack} title={t.forgotTitle} blurb={t.forgotSent(sentTo)} actions={
        <>
          <button type="submit" className="cabas-btn cabas-btn-primary"
            disabled={busy || code.length < CODE_MIN || !password}>
            {busy ? "…" : t.forgotSubmit}
          </button>
          <button type="button" className="cabas-btn cabas-btn-text" onClick={() => send()} disabled={busy}>
            {t.resend}
          </button>
        </>
      }>
        <div className="cabas-screen-body">
          <Field id="fp-code" label={t.codeLabel}>
            <CodeInput id="fp-code" value={code} onChange={setCode} autoFocus />
          </Field>
          <Field id="fp-password" label={t.newPasswordLabel}>
            <PasswordInput id="fp-password" value={password} onChange={setPassword}
              autoComplete="new-password" placeholder={t.passwordHint} />
          </Field>
          {error && <p className="cabas-error" role="alert">{error}</p>}
        </div>
      </Screen>
    </form>
  );
}
