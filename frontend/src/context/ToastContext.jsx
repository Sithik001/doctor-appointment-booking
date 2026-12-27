import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success', title = '') => {
      const id = Date.now() + Math.random();
      const defaultTitle =
        type === 'success'
          ? 'Success'
          : type === 'error'
          ? 'Error'
          : type === 'warning'
          ? 'Notice'
          : 'Info';
      setToasts((prev) => [
        ...prev,
        { id, message, type, title: title || defaultTitle },
      ]);
      setTimeout(() => dismiss(id), 4200);
    },
    [dismiss]
  );

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 size={19} color="#059669" />;
      case 'error':
        return <AlertCircle size={19} color="#DC2626" />;
      case 'warning':
        return <AlertTriangle size={19} color="#D97706" />;
      default:
        return <Info size={19} color="#0D9488" />;
    }
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="toast-container" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            <div style={{ marginTop: 1, flexShrink: 0 }}>{getIcon(t.type)}</div>
            <div style={{ flex: 1 }}>
              <div className="toast-title">{t.title}</div>
              <div className="toast-msg">{t.message}</div>
            </div>
            <button
              className="toast-close"
              aria-label="Dismiss notification"
              onClick={() => dismiss(t.id)}
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
