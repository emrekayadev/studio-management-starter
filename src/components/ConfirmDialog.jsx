// Silme gibi geri alınamayan işlemlerden önce onay ister.
// API hata döndürürse pencere açık kalır ve neden silinemediği burada gösterilir.
import { useEffect, useRef, useState } from 'react';
import { ErrorMessage } from './Feedback.jsx';

export default function ConfirmDialog({ title, children, confirmLabel = 'Sil', onConfirm, onClose }) {
  const dialog = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  async function confirm() {
    setBusy(true);
    setError(null);
    try {
      await onConfirm();
      onClose();
    } catch (failure) {
      setError(failure);
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} className="confirm" aria-labelledby="confirm-title" onCancel={(event) => {
      event.preventDefault();
      if (!busy) onClose();
    }}>
      <h2 id="confirm-title">{title}</h2>
      <div className="muted">{children}</div>
      <ErrorMessage error={error} />
      <div className="form-actions">
        {/* 409, isteğin bu haliyle hiç geçmeyeceğini söyler; aynı düğmeyi tekrar sunmayız. */}
        {error?.status !== 409 && (
          <button type="button" className="button danger" disabled={busy} onClick={confirm}>
            {busy ? 'Siliniyor…' : confirmLabel}
          </button>
        )}
        <button type="button" className="button secondary" disabled={busy} onClick={onClose}>
          {error?.status === 409 ? 'Kapat' : 'Vazgeç'}
        </button>
      </div>
    </dialog>
  );
}
