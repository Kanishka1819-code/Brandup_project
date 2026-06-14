import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import ToolPageLayout from '../../../components/tools/ToolPageLayout';

const tool = {
  id: 'password-generator', name: 'Password Generator', icon: '🔑', category: 'utility', color: '#2563EB',
  description: 'Generate strong, secure passwords with customizable length and character sets.',
};

const PasswordGenerator = () => {
  const [length, setLength] = useState(16);
  const [options, setOptions] = useState({ uppercase: true, lowercase: true, numbers: true, symbols: true });
  const [passwords, setPasswords] = useState([]);
  const [count, setCount] = useState(5);

  const getStrength = (pwd) => {
    let score = 0;
    if (pwd.length >= 12) score++;
    if (pwd.length >= 20) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[a-z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    if (score <= 2) return { label: 'Weak', color: '#EF4444', width: '25%' };
    if (score <= 4) return { label: 'Good', color: '#F59E0B', width: '60%' };
    if (score <= 5) return { label: 'Strong', color: '#10B981', width: '85%' };
    return { label: 'Very Strong', color: '#2563EB', width: '100%' };
  };

  const generate = () => {
    const chars = [
      options.uppercase ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : '',
      options.lowercase ? 'abcdefghijklmnopqrstuvwxyz' : '',
      options.numbers ? '0123456789' : '',
      options.symbols ? '!@#$%^&*()_+-=[]{}|;:,.<>?' : '',
    ].join('');

    if (!chars) { toast.error('Select at least one character type'); return; }

    const newPwds = Array.from({ length: count }, () =>
      Array.from(crypto.getRandomValues(new Uint8Array(length)))
        .map(b => chars[b % chars.length]).join('')
    );
    setPasswords(newPwds);
  };

  const copy = (pwd) => {
    navigator.clipboard.writeText(pwd);
    toast.success('Copied to clipboard! 📋');
  };

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Settings */}
        <div style={{ background: 'var(--bg-secondary)', borderRadius: '16px', padding: '24px', border: '1px solid var(--border-color)' }}>
          <h3 style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text-primary)', margin: '0 0 20px' }}>Password Settings</h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>
                Length: <strong style={{ color: 'var(--text-primary)' }}>{length} characters</strong>
              </label>
              <input type="range" min="8" max="64" value={length} onChange={e => setLength(+e.target.value)} style={{ width: '100%', accentColor: '#2563EB', marginBottom: '8px' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)' }}>
                <span>8</span><span>64</span>
              </div>
            </div>

            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>
                Count: <strong style={{ color: 'var(--text-primary)' }}>{count} passwords</strong>
              </label>
              <input type="range" min="1" max="20" value={count} onChange={e => setCount(+e.target.value)} style={{ width: '100%', accentColor: '#7C3AED', marginBottom: '8px' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)' }}>
                <span>1</span><span>20</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginTop: '16px' }}>
            {Object.entries({ uppercase: '🔠 Uppercase (A-Z)', lowercase: '🔡 Lowercase (a-z)', numbers: '🔢 Numbers (0-9)', symbols: '🔣 Symbols (!@#$)' }).map(([key, label]) => (
              <label key={key} style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', padding: '10px', background: 'var(--card-bg)', borderRadius: '10px', border: `1px solid ${options[key] ? '#2563EB' : 'var(--border-color)'}` }}>
                <input type="checkbox" checked={options[key]} onChange={e => setOptions(prev => ({ ...prev, [key]: e.target.checked }))} style={{ width: '16px', height: '16px', accentColor: '#2563EB' }} />
                <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)' }}>{label}</span>
              </label>
            ))}
          </div>
        </div>

        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={generate} className="btn-primary" style={{ justifyContent: 'center', padding: '14px', fontSize: '15px' }}>
          🔑 Generate {count} Password{count > 1 ? 's' : ''}
        </motion.button>

        {/* Results */}
        {passwords.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h3 style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text-primary)', margin: 0 }}>Generated Passwords</h3>
            {passwords.map((pwd, i) => {
              const strength = getStrength(pwd);
              return (
                <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                  style={{ background: 'var(--bg-secondary)', borderRadius: '12px', padding: '14px 16px', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                    <code style={{ flex: 1, fontFamily: 'monospace', fontSize: '14px', color: 'var(--text-primary)', wordBreak: 'break-all', letterSpacing: '0.05em' }}>
                      {pwd}
                    </code>
                    <button onClick={() => copy(pwd)} style={{ background: 'linear-gradient(135deg, #2563EB, #7C3AED)', border: 'none', borderRadius: '8px', padding: '6px 14px', color: 'white', fontSize: '12px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0 }}>
                      Copy
                    </button>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ flex: 1, height: '4px', background: 'var(--bg-tertiary)', borderRadius: '2px' }}>
                      <div style={{ height: '100%', width: strength.width, background: strength.color, borderRadius: '2px', transition: 'width 0.5s' }} />
                    </div>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: strength.color, minWidth: '80px' }}>{strength.label}</span>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export default PasswordGenerator;
