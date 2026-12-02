import { useEffect, useRef } from "react";

// Open overlays, innermost last, so Escape only closes the one on top.
const stack = [];

/**
 * One overlay. `variant="sheet"` slides up from the bottom on phones;
 * `variant="dialog"` is a centred card, kept for questions that need an answer.
 */
export default function Modal({ title, children, onClose, variant = "sheet" }) {
  const token = useRef({});
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const me = token.current;
    stack.push(me);
    const onKey = (e) => {
      if (e.key === "Escape" && stack[stack.length - 1] === me) { closeRef.current(); }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      stack.splice(stack.indexOf(me), 1);
    };
  }, []);

  return (
    <div className={`cabas-scrim is-${variant}`}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`cabas-${variant}`} role="dialog" aria-modal="true" aria-label={title}>
        {variant === "sheet" && <div className="cabas-grab" aria-hidden="true" />}
        {children}
      </div>
    </div>
  );
}
