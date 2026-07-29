function ConfirmDialog({
  open,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  type = "danger",
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open) {
    return null;
  }

  function handleBackgroundClick(event) {
    if (
      event.target === event.currentTarget &&
      !loading
    ) {
      onCancel();
    }
  }

  return (
    <div
      className="dialog-background"
      onMouseDown={handleBackgroundClick}
    >
      <section
        className="confirmation-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirmation-title"
      >
        <div
          className={`confirmation-icon confirmation-${type}`}
        >
          {type === "danger" ? "!" : "✓"}
        </div>

        <h2 id="confirmation-title">
          {title}
        </h2>

        <p>{message}</p>

        <div className="confirmation-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={onCancel}
            disabled={loading}
          >
            {cancelText}
          </button>

          <button
            type="button"
            className={
              type === "danger"
                ? "danger-button"
                : "success-button"
            }
            onClick={onConfirm}
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : confirmText}
          </button>
        </div>
      </section>
    </div>
  );
}

export default ConfirmDialog;