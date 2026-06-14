import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useAnimation, useInView } from 'framer-motion';
import { useDispatch } from 'react-redux';
import { openSignupModal } from '../../store/slices/uiSlice';
import { useTranslation } from '../../hooks/useTranslation';

// ─── Orbit Visualization ───────────────────────────────────────────────────────
const OrbitVisualization = () => {
  const orbitIcons = [
    { label: 'PDF', color: '#EF4444', bg: 'rgba(239,68,68,0.12)', angle: 0, radius: 130 },
    { label: 'IMG', color: '#7C3AED', bg: 'rgba(124,58,237,0.12)', angle: 60, radius: 130 },
    { label: 'ZIP', color: '#F59E0B', bg: 'rgba(245,158,11,0.12)', angle: 120, radius: 130 },
    { label: 'QR', color: '#10B981', bg: 'rgba(16,185,129,0.12)', angle: 180, radius: 130 },
    { label: 'DOCX', color: '#2563EB', bg: 'rgba(37,99,235,0.12)', angle: 240, radius: 130 },
    { label: 'XLSX', color: '#06B6D4', bg: 'rgba(6,182,212,0.12)', angle: 300, radius: 130 },
  ];

  const innerIcons = [
    { label: '⚙️', angle: 30, radius: 72 },
    { label: '🔒', angle: 150, radius: 72 },
    { label: '✨', angle: 270, radius: 72 },
  ];

  return (
    <div style={{ position: 'relative', width: '380px', height: '380px', flexShrink: 0 }}>
      {/* Rings */}
      {[170, 110, 60].map((r, i) => (
        <motion.div
          key={r}
          style={{
            position: 'absolute',
            top: '50%', left: '50%',
            width: r * 2, height: r * 2,
            marginLeft: -r, marginTop: -r,
            borderRadius: '50%',
            border: `1px solid rgba(37,99,235,${0.1 - i * 0.02})`,
            background: `rgba(37,99,235,${0.015 - i * 0.004})`,
          }}
          animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
          transition={{ duration: 30 + i * 10, repeat: Infinity, ease: 'linear' }}
        />
      ))}

      {/* Pulse glow rings */}
      {[0, 1].map(i => (
        <motion.div
          key={i}
          style={{
            position: 'absolute', top: '50%', left: '50%',
            width: 80, height: 80, marginLeft: -40, marginTop: -40,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, rgba(37,99,235,0.4), rgba(124,58,237,0.4))',
          }}
          animate={{ scale: [1, 2.5, 1], opacity: [0.5, 0, 0.5] }}
          transition={{ duration: 2.5, delay: i * 1.25, repeat: Infinity, ease: 'easeOut' }}
        />
      ))}

      {/* Center Hub */}
      <motion.div
        style={{
          position: 'absolute', top: '50%', left: '50%',
          width: 80, height: 80, marginLeft: -40, marginTop: -40,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #2563EB, #7C3AED)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 10, cursor: 'pointer',
          boxShadow: '0 0 0 8px rgba(37,99,235,0.15), 0 0 40px rgba(37,99,235,0.4)',
        }}
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        whileHover={{ scale: 1.12 }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: 'white', fontSize: '10px', fontWeight: 800, lineHeight: 1.2 }}>ToolNova</div>
          <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '9px', fontWeight: 600 }}>AI</div>
        </div>
      </motion.div>

      {/* Outer orbit icons */}
      {orbitIcons.map((icon, i) => {
        const rad = (icon.angle * Math.PI) / 180;
        const x = Math.cos(rad) * icon.radius;
        const y = Math.sin(rad) * icon.radius;

        return (
          <motion.div
            key={icon.label}
            style={{
              position: 'absolute',
              top: '50%', left: '50%',
              marginLeft: -30, marginTop: -30,
              width: 60, height: 60,
            }}
            animate={{
              x: [
                Math.cos((icon.angle * Math.PI) / 180) * icon.radius,
                Math.cos(((icon.angle + 360) * Math.PI) / 180) * icon.radius,
              ],
              y: [
                Math.sin((icon.angle * Math.PI) / 180) * icon.radius,
                Math.sin(((icon.angle + 360) * Math.PI) / 180) * icon.radius,
              ],
            }}
            transition={{
              duration: 12 + i * 0.5,
              repeat: Infinity,
              ease: 'linear',
            }}
            initial={{
              x: Math.cos((icon.angle * Math.PI) / 180) * icon.radius,
              y: Math.sin((icon.angle * Math.PI) / 180) * icon.radius,
            }}
            whileHover={{ scale: 1.2 }}
          >
            <div style={{
              width: 60, height: 60, borderRadius: '14px',
              background: icon.bg, border: `2px solid ${icon.color}30`,
              backdropFilter: 'blur(12px)',
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              gap: '2px', cursor: 'pointer',
              boxShadow: `0 4px 20px ${icon.color}25`,
            }}>
              <div style={{ width: 8, height: 8, borderRadius: '2px', background: icon.color }} />
              <span style={{ fontSize: '9px', fontWeight: 800, color: icon.color, letterSpacing: '0.05em' }}>{icon.label}</span>
            </div>
          </motion.div>
        );
      })}

      {/* Inner orbit icons */}
      {innerIcons.map((icon, i) => {
        const rad = (icon.angle * Math.PI) / 180;
        return (
          <motion.div
            key={i}
            style={{
              position: 'absolute', top: '50%', left: '50%',
              marginLeft: -20, marginTop: -20,
              width: 40, height: 40,
            }}
            animate={{
              x: [
                Math.cos((icon.angle * Math.PI) / 180) * icon.radius,
                Math.cos(((icon.angle + 360) * Math.PI) / 180) * icon.radius,
              ],
              y: [
                Math.sin((icon.angle * Math.PI) / 180) * icon.radius,
                Math.sin(((icon.angle + 360) * Math.PI) / 180) * icon.radius,
              ],
            }}
            initial={{
              x: Math.cos(rad) * icon.radius,
              y: Math.sin(rad) * icon.radius,
            }}
            transition={{ duration: 8, repeat: Infinity, ease: 'linear', delay: i * 0.5 }}
          >
            <div style={{
              width: 40, height: 40, borderRadius: '10px',
              background: 'var(--card-bg)', border: '1px solid var(--border-color)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '16px', boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
            }}>
              {icon.label}
            </div>
          </motion.div>
        );
      })}

      {/* Connection lines */}
      <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', opacity: 0.2 }}>
        {orbitIcons.map((icon, i) => {
          const rad = (icon.angle * Math.PI) / 180;
          const x = 190 + Math.cos(rad) * icon.radius;
          const y = 190 + Math.sin(rad) * icon.radius;
          return (
            <line key={i} x1="190" y1="190" x2={x} y2={y} stroke="#2563EB" strokeWidth="1" strokeDasharray="4 4" />
          );
        })}
      </svg>
    </div>
  );
};

// ─── Animated Counter ──────────────────────────────────────────────────────────
const Counter = ({ end, suffix = '', label }) => {
  const [count, setCount] = React.useState(0);
  const ref = useRef();
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const duration = 2000;
    const step = end / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setCount(end); clearInterval(timer); } else { setCount(Math.floor(start)); }
    }, 16);
    return () => clearInterval(timer);
  }, [inView, end]);

  return (
    <div ref={ref} style={{ textAlign: 'center' }}>
      <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: 'clamp(24px, 3vw, 36px)', background: 'linear-gradient(135deg, #2563EB, #7C3AED)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
        {count.toLocaleString()}{suffix}
      </div>
      <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 500, marginTop: '4px' }}>{label}</div>
    </div>
  );
};

// ─── Hero Section ──────────────────────────────────────────────────────────────
const HeroSection = () => {
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const trustItems = [
    { icon: '✓', text: t('trustNoCard') },
    { icon: '✓', text: t('trustFree') },
    { icon: '✓', text: t('trustSecure') },
    { icon: '🔒', text: t('trustNoUpload') },
  ];

  return (
    <section className="gradient-hero" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', paddingTop: '88px', paddingBottom: '60px', position: 'relative', overflow: 'hidden' }}>
      {/* Background decorations */}
      <div style={{
        position: 'absolute', top: '-200px', right: '-200px', width: '600px', height: '600px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(124,58,237,0.08) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: '-100px', left: '-100px', width: '400px', height: '400px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(6,182,212,0.06) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Floating dots grid */}
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle, rgba(37,99,235,0.06) 1px, transparent 1px)', backgroundSize: '40px 40px', pointerEvents: 'none' }} />

      <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '60px', justifyContent: 'space-between', width: '100%' }}>
        {/* Left Content */}
        <div style={{ flex: 1, maxWidth: '580px' }}>
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="badge badge-primary" style={{ marginBottom: '24px', display: 'inline-flex' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#2563EB', display: 'inline-block' }} />
              {t('heroBadge')}
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontWeight: 900,
              fontSize: 'clamp(36px, 5vw, 64px)',
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
              color: 'var(--text-primary)',
              margin: '0 0 8px',
            }}
          >
            {t('heroTitle1')}
          </motion.h1>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.18 }}
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontWeight: 900,
              fontSize: 'clamp(36px, 5vw, 64px)',
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
              margin: '0 0 24px',
            }}
          >
            <span className="gradient-text animate-gradient">{t('heroTitle2')}</span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.28 }}
            style={{ fontSize: '18px', color: 'var(--text-secondary)', lineHeight: 1.7, margin: '0 0 36px', maxWidth: '480px' }}
          >
            {t('heroSubtitle')}
          </motion.p>

          {/* Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.38 }}
            style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '32px' }}
          >
            <Link to="/tools" className="btn-primary" style={{ padding: '14px 28px', fontSize: '16px' }}>
              {t('exploreTools')}
            </Link>
            <button
              onClick={() => dispatch(openSignupModal())}
              className="btn-secondary"
              style={{ padding: '14px 28px', fontSize: '16px' }}
            >
              {t('getStarted')}
            </button>
          </motion.div>

          {/* Trust Indicators */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}
          >
            {trustItems.map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>
                <span style={{ color: '#10B981', fontWeight: 700 }}>{item.icon}</span>
                {item.text}
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right — Orbit Visualization */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.2 }}
          style={{ flexShrink: 0 }}
          className="hide-mobile"
        >
          <OrbitVisualization />
        </motion.div>
      </div>

      {/* Stats Bar */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.7 }}
        style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          background: 'var(--card-bg)', borderTop: '1px solid var(--border-color)',
          padding: '24px 0',
        }}
      >
        <div className="container" style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: '24px' }}>
          <Counter end={100} suffix="+" label={t('counterTools')} />
          <div style={{ width: '1px', background: 'var(--border-color)' }} />
          <Counter end={500000} suffix="+" label={t('counterUsers')} />
          <div style={{ width: '1px', background: 'var(--border-color)' }} />
          <Counter end={10} suffix="M+" label={t('counterFiles')} />
          <div style={{ width: '1px', background: 'var(--border-color)' }} />
          <Counter end={100} suffix="%" label={t('counterBrowser')} />
        </div>
      </motion.div>

      <style>{`
        @media (max-width: 1024px) {
          .hide-mobile { display: none !important; }
        }
      `}</style>
    </section>
  );
};

export default HeroSection;
