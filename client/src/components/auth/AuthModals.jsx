import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { loginUser, registerUser } from '../../store/slices/authSlice';
import { closeLoginModal, closeSignupModal, switchToLogin, switchToSignup, openLoginModal } from '../../store/slices/uiSlice';
import { toast } from 'react-hot-toast';
import { useTranslation } from '../../hooks/useTranslation';

// ─── Modal Backdrop ────────────────────────────────────────────────────────────
const Backdrop = ({ onClick }) => (
  <motion.div
    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    onClick={onClick}
    style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', zIndex: 2000 }}
  />
);

// ─── Modal Shell ──────────────────────────────────────────────────────────────
const ModalShell = ({ children, onClose }) => (
  <AnimatePresence>
    <Backdrop onClick={onClose} />
    <div style={{
      position: 'fixed', inset: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 2001, padding: '16px', pointerEvents: 'none'
    }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 20 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        style={{
          width: '100%', maxWidth: '440px',
          pointerEvents: 'auto',
          display: 'flex', flexDirection: 'column'
        }}
      >
        <div style={{
          background: 'var(--card-bg)', borderRadius: '24px',
          border: '1px solid var(--border-color)',
          boxShadow: '0 32px 80px rgba(0,0,0,0.25)',
          position: 'relative',
          display: 'flex', flexDirection: 'column',
          maxHeight: 'calc(100vh - 48px)',
          width: '100%',
        }}>
          <button
            onClick={onClose}
            type="button"
            style={{
              position: 'absolute', top: '16px', right: '16px',
              background: 'none', border: 'none', color: 'var(--text-muted)',
              cursor: 'pointer', fontSize: '18px', display: 'flex',
              alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px',
              borderRadius: '50%', transition: 'all 0.2s', zIndex: 10
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-secondary)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = 'var(--text-muted)'; }}
          >
            ✕
          </button>
          
          <div style={{
            padding: '32px',
            overflowY: 'auto',
            scrollbarWidth: 'thin',
            width: '100%',
          }}>
            {children}
          </div>
        </div>
      </motion.div>
    </div>
  </AnimatePresence>
);

// ─── Social Button ─────────────────────────────────────────────────────────────
const SocialBtn = ({ icon, label, onClick }) => (
  <button
    onClick={onClick}
    style={{
      flex: 1, padding: '11px', border: '1px solid var(--border-color)', borderRadius: '10px',
      background: 'var(--bg-secondary)', cursor: 'pointer', fontFamily: 'inherit',
      fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
      transition: 'all 0.2s',
    }}
    onMouseEnter={e => { e.currentTarget.style.borderColor = '#2563EB'; e.currentTarget.style.background = 'var(--bg-tertiary)'; }}
    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-color)'; e.currentTarget.style.background = 'var(--bg-secondary)'; }}
  >
    <span style={{ fontSize: '16px' }}>{icon}</span>
    {label}
  </button>
);

const handleSocialLogin = (provider) => {
  const width = 500;
  const height = 650;
  const left = window.screen.width / 2 - width / 2;
  const top = window.screen.height / 2 - height / 2;
  window.open(
    `/auth/${provider}/simulate`,
    `${provider === 'google' ? 'Google' : 'GitHub'} Sign-In`,
    `width=${width},height=${height},left=${left},top=${top},status=no,location=no,toolbar=no,menubar=no`
  );
};

// ─── Login Modal ──────────────────────────────────────────────────────────────
export const LoginModal = () => {
  const dispatch = useDispatch();
  const { loginModalOpen } = useSelector(s => s.ui);
  const { loading, error } = useSelector(s => s.auth);
  const { register, handleSubmit, formState: { errors } } = useForm();
  const { t } = useTranslation();

  const onSubmit = async (data) => {
    const result = await dispatch(loginUser(data));
    if (loginUser.fulfilled.match(result)) {
      toast.success('Welcome back! 🎉');
      dispatch(closeLoginModal());
    } else {
      toast.error(result.payload || 'Login failed');
    }
  };

  useEffect(() => {
    if (!loginModalOpen) return;
    const handler = (e) => e.key === 'Escape' && dispatch(closeLoginModal());
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [loginModalOpen, dispatch]);

  if (!loginModalOpen) return null;

  return (
    <ModalShell onClose={() => dispatch(closeLoginModal())}>
      {/* Logo */}
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'linear-gradient(135deg, #2563EB, #7C3AED)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px', fontSize: '20px' }}>
          🔐
        </div>
        <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: '20px', color: 'var(--text-primary)', margin: '0 0 4px' }}>{t('welcomeBack')}</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>{t('signInDesc')}</p>
      </div>

      {/* Social */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
        <SocialBtn icon="G" label={t('google')} onClick={() => handleSocialLogin('google')} />
        <SocialBtn icon="⌨" label={t('github')} onClick={() => handleSocialLogin('github')} />
      </div>

      {/* Divider */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
        <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }} />
        <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>{t('or')}</span>
        <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }} />
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>{t('emailLabel')}</label>
          <input className="input" type="email" placeholder="you@example.com" {...register('email', { required: 'Email required' })} />
          {errors.email && <p style={{ color: '#EF4444', fontSize: '12px', marginTop: '4px' }}>{errors.email.message}</p>}
        </div>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>{t('passwordLabel')}</label>
            <button type="button" style={{ fontSize: '12px', color: '#2563EB', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>{t('forgotPassword')}</button>
          </div>
          <input className="input" type="password" placeholder="••••••••" {...register('password', { required: 'Password required' })} />
          {errors.password && <p style={{ color: '#EF4444', fontSize: '12px', marginTop: '4px' }}>{errors.password.message}</p>}
        </div>
        {error && <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', color: '#EF4444' }}>{error}</div>}
        <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center', padding: '13px', marginTop: '4px', opacity: loading ? 0.7 : 1 }}>
          {loading ? '⏳ ...' : t('signInBtn')}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '13px', color: 'var(--text-muted)' }}>
        {t('dontHaveAccount')}{' '}
        <button onClick={() => dispatch(switchToSignup())} style={{ color: '#2563EB', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: '13px' }}>
          {t('signUpFreeLink')}
        </button>
      </p>
    </ModalShell>
  );
};

// ─── Signup Modal ─────────────────────────────────────────────────────────────
export const SignupModal = () => {
  const dispatch = useDispatch();
  const { signupModalOpen } = useSelector(s => s.ui);
  const { loading, error } = useSelector(s => s.auth);
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const password = watch('password');
  const { t } = useTranslation();

  const onSubmit = async (data) => {
    const result = await dispatch(registerUser({ name: data.name, email: data.email, password: data.password }));
    if (registerUser.fulfilled.match(result)) {
      toast.success('Account created! Welcome to ToolNova AI 🚀');
      dispatch(closeSignupModal());
    } else {
      toast.error(result.payload || 'Registration failed');
    }
  };

  if (!signupModalOpen) return null;

  return (
    <ModalShell onClose={() => dispatch(closeSignupModal())}>
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'linear-gradient(135deg, #7C3AED, #06B6D4)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px', fontSize: '20px' }}>
          🚀
        </div>
        <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: '20px', color: 'var(--text-primary)', margin: '0 0 4px' }}>{t('createAccountTitle')}</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
          {t('trustFree')} · {t('trustNoCard')}
        </p>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
        <SocialBtn icon="G" label={t('google')} onClick={() => handleSocialLogin('google')} />
        <SocialBtn icon="⌨" label={t('github')} onClick={() => handleSocialLogin('github')} />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
        <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }} />
        <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>{t('or')}</span>
        <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }} />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>{t('fullNameLabel')}</label>
          <input className="input" type="text" placeholder="John Doe" {...register('name', { required: 'Name required' })} />
          {errors.name && <p style={{ color: '#EF4444', fontSize: '12px', marginTop: '4px' }}>{errors.name.message}</p>}
        </div>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>{t('emailLabel')}</label>
          <input className="input" type="email" placeholder="you@example.com" {...register('email', { required: 'Email required' })} />
          {errors.email && <p style={{ color: '#EF4444', fontSize: '12px', marginTop: '4px' }}>{errors.email.message}</p>}
        </div>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>{t('passwordLabel')}</label>
          <input className="input" type="password" placeholder="Min 8 characters" {...register('password', { required: 'Password required', minLength: { value: 8, message: 'Min 8 characters' } })} />
          {errors.password && <p style={{ color: '#EF4444', fontSize: '12px', marginTop: '4px' }}>{errors.password.message}</p>}
        </div>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>{t('confirmPasswordLabel')}</label>
          <input className="input" type="password" placeholder="Repeat password" {...register('confirmPassword', { required: 'Please confirm password', validate: v => v === password || 'Passwords do not match' })} />
          {errors.confirmPassword && <p style={{ color: '#EF4444', fontSize: '12px', marginTop: '4px' }}>{errors.confirmPassword.message}</p>}
        </div>
        {error && <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', color: '#EF4444' }}>{error}</div>}
        <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center', padding: '13px', marginTop: '4px', opacity: loading ? 0.7 : 1 }}>
          {loading ? '⏳ ...' : t('signUpBtn')}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '11px', color: 'var(--text-muted)', lineHeight: 1.6 }}>
        By signing up, you agree to our{' '}
        <a href="/terms" style={{ color: '#2563EB', textDecoration: 'none' }}>Terms</a>{' & '}
        <a href="/privacy" style={{ color: '#2563EB', textDecoration: 'none' }}>Privacy Policy</a>
      </p>
      <p style={{ textAlign: 'center', marginTop: '12px', fontSize: '13px', color: 'var(--text-muted)' }}>
        {t('alreadyHaveAccount')}{' '}
        <button onClick={() => dispatch(switchToLogin())} style={{ color: '#2563EB', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: '13px' }}>
          {t('signInLink')}
        </button>
      </p>
    </ModalShell>
  );
};
