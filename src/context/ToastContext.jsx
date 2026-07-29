import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timeoutReference = useRef(null);

  const showToast = useCallback(
    (message, type = "success") => {
      if (timeoutReference.current) {
        clearTimeout(timeoutReference.current);
      }

      setToast({
        message,
        type,
      });

      timeoutReference.current = setTimeout(() => {
        setToast(null);
      }, 3000);
    },
    []
  );

  const hideToast = () => {
    if (timeoutReference.current) {
      clearTimeout(timeoutReference.current);
    }

    setToast(null);
  };

  return (
    <ToastContext.Provider
      value={{
        showToast,
        hideToast,
      }}
    >
      {children}

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          <span className="toast-icon">
            {toast.type === "success" ? "✓" : "!"}
          </span>

          <span>{toast.message}</span>

          <button
            type="button"
            onClick={hideToast}
            aria-label="Close notification"
          >
            ×
          </button>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error(
      "useToast must be used inside ToastProvider."
    );
  }

  return context;
}