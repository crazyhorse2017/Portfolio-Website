import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useRef } from "react";

type ModalProps = {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  variant?: "standard" | "lightbox";
  onPrev?: () => void;
  onNext?: () => void;
  counter?: string;
};

export default function Modal({
  title,
  children,
  onClose,
  variant = "standard",
  onPrev,
  onNext,
  counter,
}: ModalProps) {
  const panel = useRef<HTMLElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("button, [href], input, textarea")?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key === "ArrowLeft" && onPrev) {
        event.preventDefault();
        onPrev();
        return;
      }
      if (event.key === "ArrowRight" && onNext) {
        event.preventDefault();
        onNext();
        return;
      }
      if (event.key === "Tab") {
        const focusable = panel.current?.querySelectorAll<HTMLElement>(
          "button, [href], input, textarea, [tabindex]:not([tabindex='-1'])",
        );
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
  }, [onClose, onNext, onPrev]);

  return (
    <div
      className={`modal-backdrop${variant === "lightbox" ? " is-lightbox" : ""}`}
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        ref={panel}
        className={`modal-panel${variant === "lightbox" ? " is-lightbox" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-heading"
      >
        {variant === "lightbox" ? (
          <>
            <h2 id="modal-heading" className="visually-hidden">
              {title}
            </h2>
            <div className="lightbox-bar">
              <span className="lightbox-counter">{counter ?? ""}</span>
              <div className="lightbox-actions">
                {onPrev && (
                  <button type="button" className="icon-btn" aria-label="Previous image" onClick={onPrev}>
                    <ChevronLeft size={18} />
                  </button>
                )}
                {onNext && (
                  <button type="button" className="icon-btn" aria-label="Next image" onClick={onNext}>
                    <ChevronRight size={18} />
                  </button>
                )}
                <button type="button" className="icon-btn" aria-label="Close image preview" onClick={onClose}>
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="lightbox-content">{children}</div>
          </>
        ) : (
          <>
            <div className="modal-head">
              <h2 id="modal-heading" className="modal-title">
                {title}
              </h2>
              <button type="button" className="icon-btn" aria-label="Close dialog" onClick={onClose}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">{children}</div>
          </>
        )}
      </section>
    </div>
  );
}
