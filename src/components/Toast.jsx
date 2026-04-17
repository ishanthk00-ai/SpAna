import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { CheckCircle, XCircle, Info, X } from 'lucide-react';

// ─── Context ──────────────────────────────────────────────────────────────────

const ToastContext = createContext(null);

export function useToast() {
  return useContext(ToastContext);
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  const showToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = ++idRef.current;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </ToastContext.Provider>
  );
}

// ─── Container ────────────────────────────────────────────────────────────────

function ToastContainer({ toasts, onDismiss }) {
  if (toasts.length === 0) return null;
  return (
    <div style={{
      position: 'fixed',
      bottom: 24,
      right: 24,
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
      zIndex: 9999,
      maxWidth: 380,
      pointerEvents: 'none',
    }}>
      {toasts.map(t => (
        <Toast key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

// ─── Single Toast ─────────────────────────────────────────────────────────────

const TOAST_STYLES = {
  success: { bg: '#14532d', border: '#16a34a', Icon: CheckCircle, iconColor: '#4ade80' },
  error:   { bg: '#450a0a', border: '#dc2626', Icon: XCircle,      iconColor: '#f87171' },
  info:    { bg: '#1e293b', border: '#334155', Icon: Info,          iconColor: '#94a3b8' },
};

function Toast({ toast, onDismiss }) {
  const cfg = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
  const { Icon } = cfg;
  return (
    <div style={{
      background: cfg.bg,
      border: `1px solid ${cfg.border}`,
      borderRadius: 10,
      padding: '12px 16px',
      display: 'flex',
      alignItems: 'flex-start',
      gap: 10,
      boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
      animation: 'toastIn 200ms ease-out',
      pointerEvents: 'all',
    }}>
      <Icon size={16} color={cfg.iconColor} style={{ flexShrink: 0, marginTop: 1 }} />
      <span style={{ fontSize: 13, color: '#f1f5f9', lineHeight: 1.5, flex: 1 }}>
        {toast.message}
      </span>
      <button
        onClick={() => onDismiss(toast.id)}
        style={{
          background: 'none', border: 'none', cursor: 'pointer',
          color: '#64748b', display: 'flex', alignItems: 'center', padding: 0,
          flexShrink: 0,
        }}
      >
        <X size={14} />
      </button>
    </div>
  );
}
