import { useState } from "react";

import Icon from "./Icon";
import { translations, formatDate } from "../i18n";
import { releases, isUnread } from "../changelog";

/* ------------------------------------------------------------------ */
/* Screen: patch notes                                                 */
/* ------------------------------------------------------------------ */

export default function PatchNotes({ lastSeen, onBack }) {
  const t = translations.notes;
  // What was unread when the screen opened keeps its tag while it is shown,
  // even though opening it marks everything as read.
  const [seenBefore] = useState(lastSeen);
  return (
    <div className="cabas-wrap">
      <div className="cabas-top">
        <button className="cabas-back" onClick={onBack}><Icon name="back" /> {t.back}</button>
      </div>
      <h1 className="cabas-screen-title">{t.title}</h1>
      <p className="cabas-screen-blurb" style={{ marginBottom: 18 }}>{t.blurb}</p>
      {releases().map((release) => (
        <section className="cabas-card cabas-release" key={release.version}>
          <div className="hd">
            <span className="ver">{release.version}</span>
            <span className="dt">{formatDate(new Date(`${release.date}T12:00:00`).getTime(), true)}</span>
            {isUnread(release.version, seenBefore) && <span className="new">{t.newTag}</span>}
          </div>
          <h2 className="ttl">{release.title}</h2>
          <ul>{release.items.map((item, i) => <li key={i}>{item}</li>)}</ul>
        </section>
      ))}
    </div>
  );
}
