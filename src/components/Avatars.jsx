import { initial } from "../helpers";

export default function Avatars({ members, max = 3 }) {
  return (
    <span className="cabas-avatars" aria-hidden="true">
      {members.slice(0, max).map((m) => (
        <span className="cabas-av" key={m.id} title={m.name}>{initial(m.name)}</span>
      ))}
    </span>
  );
}
