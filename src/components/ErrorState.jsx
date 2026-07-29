function ErrorState({
  message,
  onRetry,
}) {
  return (
    <div className="error-state">
      <div className="error-state-icon">
        !
      </div>

      <h3>Failed to load data</h3>

      <p>
        {message ||
          "The requested information could not be loaded."}
      </p>

      {onRetry && (
        <button
          type="button"
          className="secondary-button"
          onClick={onRetry}
        >
          Try Again
        </button>
      )}
    </div>
  );
}

export default ErrorState;