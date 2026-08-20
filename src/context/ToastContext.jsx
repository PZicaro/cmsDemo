import { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle, XCircle, AlertTriangle, X } from "lucide-react";

const ToastContext = createContext(null);

const ICONS = {
  success: <CheckCircle className="w-5 h-5 text-success" />,
  error:   <XCircle    className="w-5 h-5 text-danger"  />,
  warning: <AlertTriangle className="w-5 h-5 text-warning" />,
};

const BORDERS = {
  success: "border-l-4 border-success",
  error:   "border-l-4 border-danger",
  warning: "border-l-4 border-warning",
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const remove = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {/* Container */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-center gap-3 bg-white shadow-lg rounded-lg px-4 py-3 min-w-[280px] ${BORDERS[toast.type]} animate-fade-in`}
          >
            {ICONS[toast.type]}
            <span className="text-sm text-dark flex-1">{toast.message}</span>
            <button onClick={() => remove(toast.id)}>
              <X className="w-4 h-4 text-primary hover:text-dark" />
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