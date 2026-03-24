import { useState, useCallback, useEffect, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

type ToastType = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
  exiting?: boolean;
}

// Use CustomEvent for reliable cross-module communication
const TOAST_EVENT = 'tba-toast';

interface ToastEventDetail {
  message: string;
  type: ToastType;
}

// Global toast function that dispatches CustomEvent
export const toast = {
  success: (message: string) => {
    window.dispatchEvent(new CustomEvent<ToastEventDetail>(TOAST_EVENT, { detail: { message, type: 'success' } }));
  },
  error: (message: string) => {
    window.dispatchEvent(new CustomEvent<ToastEventDetail>(TOAST_EVENT, { detail: { message, type: 'error' } }));
  },
  info: (message: string) => {
    window.dispatchEvent(new CustomEvent<ToastEventDetail>(TOAST_EVENT, { detail: { message, type: 'info' } }));
  },
};

function ToastIcon({ type }: { type: ToastType }) {
  switch (type) {
    case 'success':
      return <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />;
    case 'error':
      return <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />;
    case 'info':
      return <Info className="w-5 h-5 text-blue-600 shrink-0" />;
  }
}

function ToastItemComponent({ item, onClose }: { item: ToastItem; onClose: () => void }) {
  const bgColors = {
    success: 'bg-emerald-50 border-emerald-200',
    error: 'bg-red-50 border-red-200',
    info: 'bg-blue-50 border-blue-200',
  };

  const textColors = {
    success: 'text-emerald-800',
    error: 'text-red-800',
    info: 'text-blue-800',
  };

  return (
    <div
      className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg backdrop-blur-sm ${bgColors[item.type]} ${item.exiting ? 'animate-toast-exit' : 'animate-toast-enter'}`}
      style={{ maxWidth: '420px', width: 'max-content' }}
    >
      <ToastIcon type={item.type} />
      <p className={`text-sm font-medium ${textColors[item.type]}`}>{item.message}</p>
      <button onClick={onClose} className="ml-2 shrink-0 opacity-50 hover:opacity-100 transition-opacity">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback((message: string, type: ToastType) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);

    // Auto dismiss after 3s
    setTimeout(() => {
      setToasts(prev => prev.map(t => t.id === id ? { ...t, exiting: true } : t));
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, 300);
    }, 3000);
  }, []);

  // Listen for CustomEvent from toast.success/error/info
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<ToastEventDetail>).detail;
      addToast(detail.message, detail.type);
    };
    window.addEventListener(TOAST_EVENT, handler);
    return () => window.removeEventListener(TOAST_EVENT, handler);
  }, [addToast]);

  const removeToast = useCallback((id: number) => {
    setToasts(prev => prev.map(t => t.id === id ? { ...t, exiting: true } : t));
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 300);
  }, []);

  return (
    <>
      {children}
      {createPortal(
        <div
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[9999] flex flex-col items-center gap-2 pointer-events-none"
          style={{ minWidth: '300px' }}
          data-toast-container
        >
          {toasts.map(t => (
            <div key={t.id} className="pointer-events-auto">
              <ToastItemComponent item={t} onClose={() => removeToast(t.id)} />
            </div>
          ))}
        </div>,
        document.body
      )}
    </>
  );
}
