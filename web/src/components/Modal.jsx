import { useEffect, useRef } from "react";

// Everything a keyboard can reach inside the dialog.
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

// A pop-up window. While it is open:
// - Tab and Shift+Tab move only between its own buttons and fields,
// - Escape or a click on the dark backdrop closes it,
// - and when it closes, the keyboard focus goes back to where it was before
//   (for example the Run button), so keyboard and screen reader users don't
//   get lost at the top of the page.
// `extra` is drawn on the backdrop behind the window (the win confetti).
export default function Modal({ labelledBy, className = "", onClose, extra, children }) {
  const ref = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  // Remember the focused element during the first render: by the time the
  // effect below runs, a button with autoFocus has already taken the focus.
  const beforeRef = useRef(undefined);
  if (beforeRef.current === undefined) beforeRef.current = document.activeElement;

  useEffect(() => {
    const before = beforeRef.current;
    const box = ref.current;
    // A button with autoFocus already has the focus. Otherwise focus the window.
    if (!box.contains(document.activeElement)) box.focus();

    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeRef.current();
      } else if (e.key === "Tab") {
        const items = [...box.querySelectorAll(FOCUSABLE)];
        if (items.length === 0) {
          e.preventDefault();
          return;
        }
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === box)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        } else if (!box.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      // Give the focus back, if that element is still on the page.
      if (before && document.contains(before) && typeof before.focus === "function") before.focus();
    };
  }, []);

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      {extra}
      <div ref={ref} className={`modal ${className}`} role="dialog" aria-modal="true" aria-labelledby={labelledBy} tabIndex={-1}>
        {children}
      </div>
    </div>
  );
}
