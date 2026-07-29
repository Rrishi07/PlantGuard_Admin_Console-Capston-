function LoadingState({
  message = "Loading data...",
}) {
  return (
    <div className="loading-state">
      <div className="loading-spinner" />

      <p>{message}</p>
    </div>
  );
}

export default LoadingState;