import Brand from "./Brand";
import { translations } from "../i18n";

/* ------------------------------------------------------------------ */
/* Screen: configuration is incomplete                                 */
/* ------------------------------------------------------------------ */

export default function Misconfigured({ names }) {
  const t = translations.config;
  return (
    <div className="cabas-wrap cabas-config">
      <Brand />
      <h1 className="cabas-home-title">{t.title}</h1>
      <p className="cabas-home-sub">{t.blurb(names.length)}</p>
      <div className="cabas-card">
        <ul>{names.map((name) => <li key={name}>{name}</li>)}</ul>
      </div>
      <section>
        <h2>{t.devTitle}</h2>
        <p>{t.devBody}</p>
      </section>
      <section>
        <h2>{t.prodTitle}</h2>
        <p>{t.prodBody}</p>
      </section>
    </div>
  );
}
