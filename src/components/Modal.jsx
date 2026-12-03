import { useEffect, useRef } from "react";

// Open overlays, innermost last, so Escape only closes the one on top.
const stack = [];

/* ------------------------------------------------------------------ */
/* Page scroll lock                                                    */
/* ------------------------------------------------------------------ */

// While any overlay is open the page behind must not move. iOS Safari hands a
// gesture that scrolls nothing (a sheet whose content fits) to the document,
// and ignores `overflow: hidden` on it, so the body is pinned with
// `position: fixed` and put back where it was on close.
let locks = 0;
let savedScroll = 0;

function lockPage() {
  locks += 1;
  if (locks > 1) { return; }
  savedScroll = window.scrollY;
  document.documentElement.classList.add("cabas-scroll-locked");
  Object.assign(document.body.style, {
    position: "fixed",
    top: `-${savedScroll}px`,
    left: "0",
    right: "0",
  });
}

function unlockPage() {
  locks -= 1;
  if (locks > 0) { return; }
  document.documentElement.classList.remove("cabas-scroll-locked");
  Object.assign(document.body.style, { position: "", top: "", left: "", right: "" });
  window.scrollTo(0, savedScroll);
}

/* ------------------------------------------------------------------ */
/* Swipe down to dismiss (sheets only)                                 */
/* ------------------------------------------------------------------ */

const DISMISS_FRACTION = 0.25; // of the sheet's height
const FLICK_SPEED = 0.5;       // px per ms
const FLICK_MIN = 30;          // px, so a twitch is not a flick
const SLOP = 6;                // px before deciding what the gesture is
const SCRIM_ALPHA = 0.38;
const OUT_MS = 200;

/**
 * Touch events rather than pointer events: the browser fires pointercancel as
 * soon as it starts its own scroll, whereas a non-passive touchmove can claim
 * the gesture once it is clearly a downward drag on content already at the top.
 */
function useSwipeToDismiss(sheetRef, scrimRef, closeRef, enabled) {
  useEffect(() => {
    const sheet = sheetRef.current;
    const scrim = scrimRef.current;
    if (!enabled || !sheet || !scrim) { return; }

    let start = null; // { y, x, t }
    let samples = []; // recent { y, t } while dragging, for the release speed
    let mode = "idle"; // idle | pending | drag | ignore
    let offset = 0;
    let closing = false;

    const setOffset = (dy, animate) => {
      offset = dy;
      sheet.style.transition = animate ? `transform ${OUT_MS}ms ease` : "none";
      scrim.style.transition = animate ? `background-color ${OUT_MS}ms ease` : "none";
      sheet.style.transform = `translateY(${dy}px)`;
      const progress = Math.min(1, dy / Math.max(1, sheet.offsetHeight));
      scrim.style.backgroundColor = `rgba(30, 28, 24, ${SCRIM_ALPHA * (1 - progress)})`;
    };

    const reset = () => {
      // An inline transform would turn the sheet into the containing block of
      // any fixed-position dialog nested inside it, so remove it entirely.
      sheet.style.transition = "";
      sheet.style.transform = "";
      scrim.style.transition = "";
      scrim.style.backgroundColor = "";
    };

    const onStart = (e) => {
      if (closing || e.touches.length !== 1) { mode = "ignore"; return; }
      const target = e.target;
      // Touches inside a nested overlay, or on a control that owns its own
      // drag (the aisle reorder handle), are not ours.
      if (target.closest(".cabas-scrim") !== scrim || target.closest("[data-own-gesture]")) {
        mode = "ignore";
        return;
      }
      const touch = e.touches[0];
      start = { y: touch.clientY, x: touch.clientX, t: e.timeStamp };
      samples = [];
      mode = "pending";
    };

    const onMove = (e) => {
      if (mode === "idle" || mode === "ignore" || !start) { return; }
      const touch = e.touches[0];
      const dy = touch.clientY - start.y;
      const dx = touch.clientX - start.x;
      if (mode === "pending") {
        if (Math.abs(dy) < SLOP && Math.abs(dx) < SLOP) { return; }
        // Horizontal swipes, upward swipes and downward swipes on content
        // that can still scroll up stay with the browser.
        if (Math.abs(dx) > Math.abs(dy) || dy < 0 || sheet.scrollTop > 0) {
          mode = "ignore";
          return;
        }
        mode = "drag";
        if (document.activeElement && sheet.contains(document.activeElement)) {
          document.activeElement.blur();
        }
      }
      e.preventDefault();
      setOffset(Math.max(0, dy), false);
      samples.push({ y: touch.clientY, t: e.timeStamp });
      samples = samples.filter((sample) => e.timeStamp - sample.t <= 100);
    };

    const onEnd = (e) => {
      if (mode === "drag") {
        // Speed of the end of the gesture, not of the whole of it: a slow
        // drag that ends in a flick still dismisses.
        const first = samples[0];
        const last = samples[samples.length - 1];
        const speed = first && last && last.t > first.t ? (last.y - first.y) / (last.t - first.t) : 0;
        const far = offset > sheet.offsetHeight * DISMISS_FRACTION;
        const flick = speed > FLICK_SPEED && offset > FLICK_MIN;
        if (far || flick) {
          closing = true;
          setOffset(sheet.offsetHeight, true);
          setTimeout(() => closeRef.current(), OUT_MS);
        } else {
          setOffset(0, true);
          setTimeout(() => { if (!closing) { reset(); } }, OUT_MS);
        }
      }
      mode = "idle";
      start = null;
    };

    sheet.addEventListener("touchstart", onStart, { passive: true });
    sheet.addEventListener("touchmove", onMove, { passive: false });
    sheet.addEventListener("touchend", onEnd);
    sheet.addEventListener("touchcancel", onEnd);
    return () => {
      sheet.removeEventListener("touchstart", onStart);
      sheet.removeEventListener("touchmove", onMove);
      sheet.removeEventListener("touchend", onEnd);
      sheet.removeEventListener("touchcancel", onEnd);
    };
  }, [sheetRef, scrimRef, closeRef, enabled]);
}

/* ------------------------------------------------------------------ */
/* Keep clear of the on-screen keyboard                                */
/* ------------------------------------------------------------------ */

/**
 * iOS Safari does not shrink the area fixed elements are laid out in when the
 * keyboard opens, so a sheet anchored to the bottom ends up behind it, and
 * Safari only pans the page to the focused field when it feels like it (not
 * for a field focused as the sheet opens). The scrim therefore follows the
 * visual viewport, the part of the screen actually visible: the sheet, at the
 * bottom of the scrim, then sits right above the keyboard.
 *
 * The sheet shrinks with it, and Safari never scrolls the sheet itself, so a
 * field low in a long sheet (a new aisle) would stay out of sight: the sheet
 * is scrolled to the focused field whenever it gains focus or the keyboard
 * changes the space left.
 */
const REVEAL_MARGIN = 16; // px between the field and the sheet's edge

function useFitVisualViewport(scrimRef, panelRef) {
  useEffect(() => {
    const viewport = window.visualViewport;
    const scrim = scrimRef.current;
    const panel = panelRef.current;
    if (!scrim || !panel) { return; }

    let frame = 0;
    const revealFocus = () => {
      cancelAnimationFrame(frame);
      // After layout has caught up with the new scrim size.
      frame = requestAnimationFrame(() => {
        const field = document.activeElement;
        if (!field || !field.matches("input, textarea, select")) { return; }
        // Fields of a nested overlay belong to that overlay.
        if (field.closest("[role=dialog]") !== panel) { return; }
        const box = panel.getBoundingClientRect();
        const rect = field.getBoundingClientRect();
        if (rect.bottom > box.bottom - REVEAL_MARGIN) {
          panel.scrollTop += rect.bottom - box.bottom + REVEAL_MARGIN;
        } else if (rect.top < box.top + REVEAL_MARGIN) {
          panel.scrollTop -= box.top + REVEAL_MARGIN - rect.top;
        }
      });
    };

    const fit = () => {
      // Pinch zoom also shrinks the visual viewport: leave the scrim alone then.
      if (viewport.scale > 1.01) {
        Object.assign(scrim.style, { top: "", height: "", bottom: "" });
      } else {
        Object.assign(scrim.style, {
          top: `${viewport.offsetTop}px`,
          height: `${viewport.height}px`,
          bottom: "auto",
        });
      }
      revealFocus();
    };

    panel.addEventListener("focusin", revealFocus);
    if (viewport) {
      fit();
      viewport.addEventListener("resize", fit);
      viewport.addEventListener("scroll", fit);
    }
    return () => {
      cancelAnimationFrame(frame);
      panel.removeEventListener("focusin", revealFocus);
      if (viewport) {
        viewport.removeEventListener("resize", fit);
        viewport.removeEventListener("scroll", fit);
      }
    };
  }, [scrimRef, panelRef]);
}

/* ------------------------------------------------------------------ */
/* Overlay                                                             */
/* ------------------------------------------------------------------ */

/**
 * One overlay. `variant="sheet"` slides up from the bottom on phones and can
 * be swiped down to close; `variant="dialog"` is a centred card, kept for
 * questions that need an explicit answer.
 */
export default function Modal({ title, children, onClose, variant = "sheet" }) {
  const token = useRef({});
  const closeRef = useRef(onClose);
  const scrimRef = useRef(null);
  const panelRef = useRef(null);
  closeRef.current = onClose;

  useEffect(() => {
    const me = token.current;
    stack.push(me);
    lockPage();
    const onKey = (e) => {
      if (e.key === "Escape" && stack[stack.length - 1] === me) { closeRef.current(); }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      stack.splice(stack.indexOf(me), 1);
      unlockPage();
    };
  }, []);

  useFitVisualViewport(scrimRef, panelRef);
  useSwipeToDismiss(panelRef, scrimRef, closeRef, variant === "sheet");

  return (
    <div ref={scrimRef} className={`cabas-scrim is-${variant}`}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={panelRef} className={`cabas-${variant}`} role="dialog" aria-modal="true" aria-label={title}>
        {variant === "sheet" && <div className="cabas-grab" aria-hidden="true" />}
        {children}
      </div>
    </div>
  );
}
