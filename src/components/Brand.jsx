/**
 * The bag-with-a-tick from the app icon, drawn in pen blue on paper. The
 * viewBox is cropped to the stroke's ink (24-unit icon grid, stroke 2) so the
 * box lines up with the text: its left edge with the page margin, its top and
 * bottom with the top of the "b" and the foot of the "C" (see .cabas-wordmark).
 */
function Logo() {
  return (
    <svg viewBox="3 3 18 19" width="20.84" height="22" fill="none" stroke="currentColor"
      strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9h16l-1.6 10.2a2 2 0 0 1-2 1.8H7.6a2 2 0 0 1-2-1.8Z" />
      <path d="M8.5 9c0-3 1.5-5 3.5-5s3.5 2 3.5 5" />
      <path d="M8.6 14.9l2.3 2.3 4.5-4.6" />
    </svg>
  );
}

export default function Brand({ children }) {
  return (
    <div className="cabas-brand">
      <div className="cabas-wordmark"><Logo /><span>Cabas</span></div>
      {children}
    </div>
  );
}
