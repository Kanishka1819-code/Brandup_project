import React, { useState } from 'react';
import axios from 'axios';

export default function GitHubSimulate() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [customMode, setCustomMode] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customEmail, setCustomEmail] = useState('');

  const handleAuthorize = async (account) => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post('/api/v1/auth/social-login', {
        email: account.email,
        name: account.name,
        avatar: account.avatar,
        provider: 'github',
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
    handleAuthorize({
      name: customName,
      email: customEmail,
      avatar: 'https://avatars.githubusercontent.com/u/9919?v=4',
      providerId: 'github_' + Math.random().toString(36).substring(2, 11)
    });
  };

  const defaultUser = {
    name: 'GitHub Developer',
    email: 'git-developer@github.com',
    avatar: 'https://avatars.githubusercontent.com/u/9919?v=4',
    providerId: 'github_82739482'
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#F6F8FA', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
      padding: '20px', color: '#1F2328'
    }}>
      <div style={{
        background: '#ffffff', borderRadius: '6px', border: '1px solid #D0D7DE', padding: '32px',
        width: '100%', maxWidth: '480px', boxShadow: '0 8px 24px rgba(140,149,159,0.2)',
        textAlign: 'center'
      }}>
        {/* GitHub Header Logos */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px', marginBottom: '24px' }}>
          {/* GitHub Logo */}
          <svg width="40" height="40" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.35 3.12.88.01.64.01 1.11.01 1.24 0 .21-.15.47-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
          </svg>

          <span style={{ fontSize: '24px', color: '#8c959f' }}>↔</span>

          {/* ToolNova App Custom Badge */}
          <div style={{
            width: '40px', height: '40px', borderRadius: '8px',
            background: 'linear-gradient(135deg, #7C3AED, #06B6D4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '18px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}>
            🚀
          </div>
        </div>

        <h1 style={{ fontSize: '22px', fontWeight: '600', margin: '0 0 8px' }}>
          Authorize ToolNova AI
        </h1>
        <p style={{ fontSize: '14px', color: '#57606A', margin: '0 0 24px', lineHeight: 1.5 }}>
          <strong>ToolNova AI</strong> wants to access your GitHub public profile details.
        </p>

        {loading ? (
          <div style={{ padding: '30px 0' }}>
            <div style={{
              width: '24px', height: '24px', border: '3px solid #E3E8EC', borderTopColor: '#24292F',
              borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 12px'
            }} />
            <p style={{ fontSize: '14px', color: '#57606A', margin: 0 }}>Connecting with GitHub...</p>
            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
          </div>
        ) : customMode ? (
          <form onSubmit={handleCustomSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', textAlign: 'left' }}>
            <div>
              <label style={{ fontSize: '13px', fontWeight: '600', color: '#24292F', display: 'block', marginBottom: '6px' }}>GitHub Username</label>
              <input
                required
                type="text"
                value={customName}
                onChange={e => setCustomName(e.target.value)}
                placeholder="e.g. octocat"
                style={{
                  width: '100%', padding: '8px 12px', border: '1px solid #D0D7DE', borderRadius: '6px',
                  fontSize: '14px', background: '#F6F8FA', color: '#1F2328', outline: 'none'
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: '13px', fontWeight: '600', color: '#24292F', display: 'block', marginBottom: '6px' }}>Public Email</label>
              <input
                required
                type="email"
                value={customEmail}
                onChange={e => setCustomEmail(e.target.value)}
                placeholder="e.g. octocat@github.com"
                style={{
                  width: '100%', padding: '8px 12px', border: '1px solid #D0D7DE', borderRadius: '6px',
                  fontSize: '14px', background: '#F6F8FA', color: '#1F2328', outline: 'none'
                }}
              />
            </div>
            {error && <p style={{ fontSize: '13px', color: '#CF222E', margin: 0 }}>{error}</p>}
            <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
              <button
                type="button"
                onClick={() => setCustomMode(false)}
                style={{
                  flex: 1, background: '#ffffff', border: '1px solid #D0D7DE', color: '#24292F',
                  padding: '10px 16px', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: '600'
                }}
              >
                Back
              </button>
              <button
                type="submit"
                style={{
                  flex: 1, background: '#1F883D', border: 'none', color: '#ffffff',
                  padding: '10px 16px', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: '600'
                }}
              >
                Submit & Authorize
              </button>
            </div>
          </form>
        ) : (
          <div>
            {/* Scope Details */}
            <div style={{ textAlign: 'left', background: '#F6F8FA', borderRadius: '6px', padding: '16px', marginBottom: '24px', border: '1px solid #D0D7DE' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', fontSize: '13px', lineHeight: 1.4 }}>
                <span style={{ fontSize: '16px' }}>👤</span>
                <div>
                  <strong>Personal user data</strong>
                  <div style={{ color: '#57606A', marginTop: '2px' }}>Read access to your public profile (username, full name, avatar) and email address.</div>
                </div>
              </div>
            </div>

            {error && <p style={{ fontSize: '13px', color: '#CF222E', marginBottom: '16px' }}>{error}</p>}

            {/* Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                onClick={() => handleAuthorize(defaultUser)}
                style={{
                  width: '100%', background: '#218838', border: '1px solid rgba(27,31,35,0.15)', color: '#ffffff',
                  padding: '12px 16px', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: '600',
                  boxShadow: '0 1px 0 rgba(27,31,35,0.1)'
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#1e7e34'}
                onMouseLeave={e => e.currentTarget.style.background = '#218838'}
              >
                Authorize ToolNova AI ({defaultUser.email})
              </button>

              <button
                onClick={() => setCustomMode(true)}
                style={{
                  width: '100%', background: '#ffffff', border: '1px solid #D0D7DE', color: '#24292F',
                  padding: '12px 16px', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: '600'
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#F6F8FA'}
                onMouseLeave={e => e.currentTarget.style.background = '#ffffff'}
              >
                Authorize with another GitHub Account
              </button>

              <button
                onClick={() => window.close()}
                style={{
                  width: '100%', background: 'none', border: 'none', color: '#CF222E',
                  padding: '10px', cursor: 'pointer', fontSize: '13px', fontWeight: '500'
                }}
              >
                Cancel authorization
              </button>
            </div>
          </div>
        )}

        <div style={{ borderTop: '1px solid #D0D7DE', marginTop: '28px', paddingTop: '16px', fontSize: '12px', color: '#57606A', textAlign: 'left', lineHeight: 1.4 }}>
          You will be redirected back to <strong>ToolNova AI</strong> after authorization completes. Access can be revoked at any time in your GitHub account settings.
        </div>
      </div>
    </div>
  );
}
