import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import styled from 'styled-components';

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 15px;
  background-color: rgba(0, 0, 0, 0.5);
`;

const Panel = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 400px;
  max-height: 100%;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.borderRadius};
  background-color: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.darkGray};
`;

const Title = styled.div`
  padding: 10px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.mediumLightGray};
  text-transform: uppercase;
  font-family: ${({ theme }) => theme.fonts.secondary};
  font-size: 0.8em;
  color: ${({ theme }) => theme.colors.gray};
`;

const Body = styled.div`
  padding: 10px;
  overflow-y: auto;
`;

const Footer = styled.div`
  padding: 10px;
  border-top: 1px solid ${({ theme }) => theme.colors.mediumLightGray};
`;

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Modal dialog component. Closes on Escape or a click on the backdrop.
 *
 * @component
 * @param {boolean} open - Whether the modal is shown.
 * @param {function} onClose - Called when the user dismisses the modal.
 * @param {string} title - Optional heading.
 * @param {React.ReactNode} footer - Optional actions, such as a ButtonRow.
 * @param {React.ReactNode} children - The modal body.
 * @example
 * <Modal open={open} onClose={() => setOpen(false)} title="Heads up">
 *   Something happened.
 * </Modal>
 */
const Modal: React.FC<ModalProps> = ({ open, onClose, title, footer, children }) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const pressedBackdrop = useRef(false);
  const titleId = useId();

  // Focus and scroll lock depend only on `open`, so a new `onClose` identity
  // on re-render doesn't steal focus from inputs inside the modal.
  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <Backdrop
      // Only close if the press also started on the backdrop, so dragging a
      // text selection out of the panel doesn't dismiss it.
      onMouseDown={(e: React.MouseEvent) => {
        pressedBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e: React.MouseEvent) => {
        if (pressedBackdrop.current && e.target === e.currentTarget) onClose();
      }}
    >
      <Panel
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        tabIndex={-1}
      >
        {title && <Title id={titleId}>{title}</Title>}
        <Body>{children}</Body>
        {footer && <Footer>{footer}</Footer>}
      </Panel>
    </Backdrop>,
    document.body
  );
};

export default Modal;
