import { useLayoutEffect, useRef, type MouseEvent, type ReactNode, type SyntheticEvent } from "react";
import { useTranslation } from "../hooks/useTranslation";
import { OutlinedText } from "./OutlinedText";
import { SquareButton } from "./SquareButton";
import "../styles/popup.css";

type PopupProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

// A wooden window over the stage, for anything that is set rather than played: the game
// keeps running under it. Render it only while it is open; it closes with its button,
// Escape, or a click outside.
export function Popup({ title, onClose, children }: PopupProps) {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isPressOutsideRef = useRef(false);

  // Close the modal dialog before it leaves the DOM so focus can return to its opener
  // the check in return fixes loss of focus bug on weird tab+escape combination
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousFocus = dialog.ownerDocument.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, []);

  // Escape must close through our state, or the dialog would close while still rendered.
  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    onClose();
  }

  // The dialog itself is only hit outside its window: the window covers all of its box.
  // The press must start outside too, or dragging a slider past the edge would close it.
  function handleMouseDown(event: MouseEvent<HTMLDialogElement>) {
    isPressOutsideRef.current = event.target === dialogRef.current;
  }

  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    if (isPressOutsideRef.current && event.target === dialogRef.current) onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      className="nf-popup"
      aria-label={title}
      onCancel={handleCancel}
      onMouseDown={handleMouseDown}
      onClick={handleClick}
    >
      <div className="nf-popup__window nf-pop-in">
        <header className="nf-popup__header">
          <OutlinedText size="lg" as="h2">{title}</OutlinedText>
          <SquareButton icon="close" label={t("close")} variant="alt" onClick={onClose} />
        </header>
        {children}
      </div>
    </dialog>
  );
}
