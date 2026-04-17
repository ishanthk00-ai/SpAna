import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Loader } from 'lucide-react';
import { handleOAuthCallback } from '../services/strava';

/**
 * Handles the Strava OAuth redirect.
 * Strava redirects to /strava-callback?code=...&scope=...
 */
export default function StravaCallback({ onConnected }) {
  const navigate = useNavigate();
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code   = params.get('code');
    const error  = params.get('error');

    if (error || !code) {
      setStatus('error');
      setErrorMsg(error === 'access_denied'
        ? 'You denied access to Strava. Click below to try again.'
        : `OAuth error: ${error || 'Missing authorization code.'}`);
      return;
    }

    const clientId     = localStorage.getItem('apex_strava_client_id');
    const clientSecret = localStorage.getItem('apex_strava_client_secret');

    if (!clientId || !clientSecret) {
      setStatus('error');
      setErrorMsg('Strava credentials not found. Please re-enter them in Settings.');
      return;
    }

    handleOAuthCallback(code, clientId, clientSecret)
      .then(result => {
        if (result.success) {
          setStatus('success');
          onConnected?.();
          setTimeout(() => navigate('/settings'), 2000);
        } else {
          setStatus('error');
          setErrorMsg(result.error || 'Token exchange failed. Check your Client Secret and try again.');
        }
      })
      .catch(err => {
        setStatus('error');
        setErrorMsg(err.message);
      });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '60vh',
      gap: 20,
      textAlign: 'center',
      padding: '32px',
    }}>
      {status === 'loading' && (
        <>
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            background: 'rgba(252,100,22,0.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Loader size={28} color="#fc6416" style={{ animation: 'spin 1s linear infinite' }} />
          </div>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: '#f1f5f9', marginBottom: 6 }}>
              Connecting to Strava…
            </h2>
            <p style={{ fontSize: 14, color: '#64748b' }}>
              Exchanging authorization code for tokens
            </p>
          </div>
        </>
      )}

      {status === 'success' && (
        <>
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            background: '#14532d30',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <CheckCircle size={32} color="#4ade80" />
          </div>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: '#4ade80', marginBottom: 6 }}>
              Strava connected! 🎉
            </h2>
            <p style={{ fontSize: 14, color: '#64748b' }}>
              Redirecting to Settings…
            </p>
          </div>
        </>
      )}

      {status === 'error' && (
        <>
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            background: '#450a0a30',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <XCircle size={32} color="#f87171" />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: '#f87171', marginBottom: 4 }}>
              Connection Failed
            </h2>
            <p style={{ fontSize: 14, color: '#94a3b8', maxWidth: 400 }}>
              {errorMsg}
            </p>
            <button
              onClick={() => navigate('/settings')}
              style={{
                background: '#242424', border: '1px solid #2e2e2e', borderRadius: 8,
                padding: '10px 20px', color: '#f1f5f9', fontSize: 14, fontWeight: 600,
                cursor: 'pointer', fontFamily: 'Inter, sans-serif', marginTop: 4, alignSelf: 'center',
              }}
            >
              ← Back to Settings
            </button>
          </div>
        </>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
