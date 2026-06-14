import React, { useState } from 'react';
import axios from 'axios';

export default function GoogleSimulate() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [customMode, setCustomMode] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customEmail, setCustomEmail] = useState('');

  const handleSelectAccount = async (account) => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post('/api/v1/auth/social-login', {
        email: account.email,
        name: account.name,
        avatar: account.avatar,
        provider: 'google',
        providerId: account.providerId
      });

      if (res.data.success) {
        window.opener.postMessage({
          type: 'OAUTH_SUCCESS',
          token: res.data.token,
          user: res.data.user
        }, window.location.origin);
        window.close();
      } else {
        setError(res.data.message || 'Authentication failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Server connection error');
    } finally {
      setLoading(false);
    }
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (!customName || !customEmail) return;
    handleSelectAccount({
      name: customName,
      email: customEmail,
      avatar: 'https://lh3.googleusercontent.com/a/default-user=s96-c',
      providerId: 'google_' + Math.random().toString(36).substring(2, 11)
    });
  };

  const defaultAccounts = [
    {
      name: 'Kanishka',
      email: 'you@example.com',
      avatar: 'https://lh3.googleusercontent.com/a/default-user=s96-c',
      providerId: 'google_108273948293027'
    },
    {
      name: 'Test Account',
      email: 'test@toolnova.com',
      avatar: 'https://lh3.googleusercontent.com/a/default-user=s96-c',
      providerId: 'google_109283749201948'
    }
  ];

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#F0F4F9', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      padding: '20px'
    }}>
      <div style={{
        background: '#ffffff', borderRadius: '28px', padding: '40px',
        width: '100%', maxWidth: '400px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
        textAlign: 'center', position: 'relative'
      }}>
        {/* Google Logo */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
          <svg width="32" height="32" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
          </svg>
        </div>

        <h1 style={{ fontSize: '24px', fontWeight: '400', color: '#1F1F1F', margin: '0 0 8px', letterSpacing: '-0.2px' }}>
          Sign in
        </h1>
        <p style={{ fontSize: '15px', color: '#444746', margin: '0 0 28px' }}>
          to continue to <strong style={{ color: '#2563EB' }}>ToolNova AI</strong>
        </p>

        {loading ? (
          <div style={{ padding: '40px 0' }}>
            <div style={{
              width: '28px', height: '28px', border: '3px solid #E0E0E0', borderTopColor: '#1A73E8',
              borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px'
            }} />
            <p style={{ fontSize: '14px', color: '#444746', margin: 0 }}>Connecting with Google account...</p>
            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
          </div>
        ) : customMode ? (
          <form onSubmit={handleCustomSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', textAlign: 'left' }}>
            <div>
              <label style={{ fontSize: '13px', fontWeight: '600', color: '#444746', display: 'block', marginBottom: '6px' }}>Name</label>
              <input
                required
                type="text"
                value={customName}
                onChange={e => setCustomName(e.target.value)}
                placeholder="Enter name"
                style={{
                  width: '100%', padding: '12px 14px', border: '1px solid #747775', borderRadius: '4px',
                  fontSize: '15px', background: 'none', color: '#1f1f1f', outline: 'none'
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: '13px', fontWeight: '600', color: '#444746', display: 'block', marginBottom: '6px' }}>Email</label>
              <input
                required
                type="email"
                value={customEmail}
                onChange={e => setCustomEmail(e.target.value)}
                placeholder="Enter email address"
                style={{
                  width: '100%', padding: '12px 14px', border: '1px solid #747775', borderRadius: '4px',
                  fontSize: '15px', background: 'none', color: '#1f1f1f', outline: 'none'
                }}
              />
            </div>
            {error && <p style={{ fontSize: '13px', color: '#BA1A1A', margin: 0 }}>{error}</p>}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
              <button
                type="button"
                onClick={() => setCustomMode(false)}
                style={{ background: 'none', border: 'none', color: '#1A73E8', cursor: 'pointer', fontSize: '14px', fontWeight: '600' }}
              >
                Back
              </button>
              <button
                type="submit"
                style={{
                  background: '#1A73E8', border: 'none', color: 'white', padding: '10px 24px',
                  borderRadius: '100px', cursor: 'pointer', fontSize: '14px', fontWeight: '600'
                }}
              >
                Next
              </button>
            </div>
          </form>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', border: '1px solid #E0E0E0', borderRadius: '8px', overflow: 'hidden' }}>
            {defaultAccounts.map((account, idx) => (
              <button
                key={idx}
                onClick={() => handleSelectAccount(account)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px',
                  border: 'none', borderBottom: idx < defaultAccounts.length - 1 ? '1px solid #E0E0E0' : 'none',
                  background: '#ffffff', cursor: 'pointer', textAlign: 'left', width: '100%',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#F8F9FA'}
                onMouseLeave={e => e.currentTarget.style.background = '#ffffff'}
              >
                <img
                  src={account.avatar}
                  alt={account.name}
                  style={{ width: '32px', height: '32px', borderRadius: '50%' }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#1F1F1F' }}>{account.name}</div>
                  <div style={{ fontSize: '12px', color: '#5F6368' }}>{account.email}</div>
                </div>
              </button>
            ))}

            <button
              onClick={() => setCustomMode(true)}
              style={{
                display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px',
                border: 'none', borderTop: '1px solid #E0E0E0', background: '#ffffff',
                cursor: 'pointer', textAlign: 'left', width: '100%', transition: 'background 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#F8F9FA'}
              onMouseLeave={e => e.currentTarget.style.background = '#ffffff'}
            >
              <div style={{
                width: '32px', height: '32px', borderRadius: '50%', background: '#F1F3F4',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', color: '#5f6368'
              }}>
                👤
              </div>
              <div style={{ fontSize: '14px', fontWeight: '500', color: '#1A73E8' }}>Use another account</div>
            </button>
          </div>
        )}

        {error && !customMode && (
          <p style={{ fontSize: '13px', color: '#BA1A1A', marginTop: '16px', marginBottom: 0 }}>{error}</p>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#5F6368', marginTop: '36px' }}>
          <span>English (United States)</span>
          <div style={{ display: 'flex', gap: '16px' }}>
            <span>Help</span>
            <span>Privacy</span>
            <span>Terms</span>
          </div>
        </div>
      </div>
    </div>
  );
}
