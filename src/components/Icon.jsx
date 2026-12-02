const PATHS = {
  back: "M15 5l-7 7 7 7",
  more: "M4.8 12a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0 M10.8 12a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0 M16.8 12a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0",
  share: "M12 3v12 M7.5 7.5L12 3l4.5 4.5 M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1 M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  pencil: "M4 16.2V20h3.8L18.3 9.5l-3.8-3.8L4 16.2Z M13.1 7.1l3.8 3.8",
  trash: "M4 7h16 M9 7V4.8h6V7 M6.5 7l1 13h9l1-13",
  plus: "M12 5v14 M5 12h14",
  tag: "M4 4h7l9 9-7 7-9-9V4Z M8 8h.01",
  eyeOff: "M2 12c2.5-4.5 6.5-7 10-7s7.5 2.5 10 7c-2.5 4.5-6.5 7-10 7s-7.5-2.5-10-7Z M4 4l16 16",
  flag: "M5 21V4 M5 4h11l-2 4 2 4H5",
  leave: "M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3 M16 17l5-5-5-5 M21 12H9",
  grip: "M9 6h.01 M15 6h.01 M9 12h.01 M15 12h.01 M9 18h.01 M15 18h.01",
  basket: "M4 9h16l-1.6 10.2a2 2 0 0 1-2 1.8H7.6a2 2 0 0 1-2-1.8Z M8.5 9c0-3 1.5-5 3.5-5s3.5 2 3.5 5",
  x: "M6 6l12 12 M18 6L6 18",
  eye: "M2 12c2.5-4.5 6.5-7 10-7s7.5 2.5 10 7c-2.5 4.5-6.5 7-10 7s-7.5-2.5-10-7Z M9.8 12a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0",
  mail: "M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z M3.5 6.5l8.5 6.5 8.5-6.5",
  cloud: "M7 18h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.1 9.2 4.5 4.5 0 0 0 7 18Z",
  chevron: "M9 5l7 7-7 7",
  check: "M5 12.5l4.5 4.5L19 7",
};

export default function Icon({ name, size = 20, strokeWidth = 1.8 }) {
  const path = PATHS[name];
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {path.split(" M").map((segment, i) => <path key={i} d={(i ? "M" : "") + segment} />)}
    </svg>
  );
}
