import { X } from "lucide-react";
import { useEffect, useRef } from "react";

type ModalProps = {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  variant?: "standard" | "lightbox";
};

export default function Modal({ title, children, onClose, variant = "standard" }: ModalProps) {
  const panel = useRef<HTMLElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("button, [href], input, textarea, [tabindex]:not([tabindex='-1'])")?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key === "Tab") {
        const focusable = panel.current?.querySelectorAll<HTMLElement>("button, [href], input, textarea, [tabindex]:not([tabindex='-1'])");
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      previouslyFocused?.focus();
    };
  }, [onClose]);

  return (
    <div className={`modal-backdrop${variant === "lightbox" ? " is-lightbox" : ""}`} onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section ref={panel} className={`modal-panel${variant === "lightbox" ? " is-lightbox" : ""}`} role="dialog" aria-modal="true" aria-labelledby="modal-heading">
        {variant === "lightbox" ? (
          <>
            <h2 id="modal-heading" className="visually-hidden">{title}</h2>
            <div className="lightbox-controls">
              <button type="button" className="icon-button lightbox-close" aria-label="Close image preview" onClick={onClose}>
                <X size={20} />
              </button>
            </div>
            <div className="lightbox-content">{children}</div>
          </>
        ) : (
          <>
            <div className="modal-top">
              <span className="eyebrow">A quick note</span>
              <button type="button" className="icon-button" aria-label="Close dialog" onClick={onClose}>
                <X size={18} />
              </button>
            </div>
            <h2 id="modal-heading">{title}</h2>
            <div>{children}</div>
          </>
        )}
      </section>
    </div>
  );
}
