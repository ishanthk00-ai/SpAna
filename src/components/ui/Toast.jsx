import React, { useEffect, useRef } from 'react';
import { CheckCircle, XCircle, X } from 'lucide-react';

export function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3500);
    return () => clearTimeout(timer);
  }, [onClose]);

  const isSuccess = type === 'success';
  const color = isSuccess ? '#22c55e' : '#ef4444';

  return (
    <div style={{
      position: 'fixed',
      bottom: 24,
      right: 24,
      zIndex: 9999,
      background: '#1a1a1a',
      border: `1px solid ${color}60`,
      borderLeft: `3px solid ${color}`,
      borderRadius: 10,
      padding: '14px 20px',
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      minWidth: 280,
      maxWidth: 380,
      boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
      animation: 'slideInRight 0.2s ease-out',
    }}>
      {isSuccess
        ? <CheckCircle size={18} color={color} style={{ flexShrink: 0 }} />
        : <XCircle size={18} color={color} style={{ flexShrink: 0 }} />
      }
      <span style={{ color: '#f1f5f9', fontSize: 14, flex: 1 }}>{message}</span>
      <button
        onClick={onClose}
        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, color: '#64748b' }}
      >
        <X size={14} />
      </button>
      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(20px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

export function useToast() {
  const [toasts, setToasts] = React.useState([]);

  const showToast = React.useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);

  const removeToast = React.useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const ToastContainer = React.useCallback(() => (
    <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8 }}>
      {toasts.map((t, i) => (
        <Toast key={t.id} message={t.message} type={t.type} onClose={() => removeToast(t.id)} />
      ))}
    </div>
  ), [toasts, removeToast]);

  return { showToast, ToastContainer };
}
