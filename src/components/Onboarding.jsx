import { useState } from "react";

import Brand from "./Brand";
import Icon from "./Icon";
import { translations } from "../i18n";

/* ------------------------------------------------------------------ */
/* Screen: who are you (first launch, or changing one's name)          */
/* ------------------------------------------------------------------ */

export default function Onboarding({ initialName = "", onDone, onCancel }) {
  const [name, setName] = useState(initialName);
  const t = translations.onboarding;
  const submit = (e) => {
    e.preventDefault();
    if (name.trim()) { onDone(name.trim()); }
  };

  return (
    <div className="cabas-wrap cabas-onboard">
      {onCancel ? (
        <div className="cabas-top">
          <button className="cabas-back" onClick={onCancel}>
            <Icon name="back" /> {translations.back}
          </button>
        </div>
      ) : (
        <Brand />
      )}

      {onCancel ? (
        <h1>{t.renameTitle}</h1>
      ) : (
        <>
          <h1>{t.title[0]}<br />{t.title[1]}</h1>
          <ol className="cabas-steps">
            {t.steps.map((step, i) => <li key={i}><b>{i + 1}</b><span>{step}</span></li>)}
          </ol>
        </>
      )}

      <form className="cabas-onboard-form" onSubmit={submit}>
        <label className="cabas-label" htmlFor="cabas-name">{t.label}</label>
        <input id="cabas-name" className="cabas-input" value={name} autoFocus maxLength={24}
          autoComplete="given-name" placeholder={t.placeholder}
          onChange={(e) => setName(e.target.value)} />
        <p className="cabas-hint">{t.hint}</p>
        <button type="submit" className="cabas-btn cabas-btn-primary" style={{ marginTop: 16 }}
          disabled={!name.trim()}>
          {onCancel ? t.renameSubmit : t.submit}
        </button>
      </form>
    </div>
  );
}
