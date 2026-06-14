import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { toggleTheme } from '../../store/slices/themeSlice';
import { openLoginModal, openSignupModal, setActiveMegaMenu, toggleMobileMenu, closeMobileMenu, setLanguage } from '../../store/slices/uiSlice';
import { logout } from '../../store/slices/authSlice';
import { navMegaMenus } from '../../data/tools';
import { useTranslation } from '../../hooks/useTranslation';

const languages = [
  { code: 'en', label: 'English', prefix: 'US' },
  { code: 'de', label: 'Deutsch', prefix: 'DE' },
  { code: 'es', label: 'Español', prefix: 'ES' },
  { code: 'fr', label: 'Français', prefix: 'FR' },
  { code: 'sa', label: 'العربية', prefix: 'SA' },
];

const headingKeys = {
  'Optimize': 'optimize',
  'Convert To': 'convertTo',
  'Convert From': 'convertFrom',
  'Edit': 'edit',
  'Palette': 'palette',
  'Basic': 'basic',
  'Finance': 'finance',
  'Daily Use': 'dailyUse',
  'Most Popular': 'mostPopular',
};

// ─── Logo SVG ─────────────────────────────────────────────────────────────────
const Logo = () => (
  <Link to="/" className="flex items-center gap-3 group" style={{ textDecoration: 'none' }}>
    <motion.div
      whileHover={{ scale: 1.08, rotate: 5 }}
      transition={{ type: 'spring', stiffness: 400 }}
    >
      <svg width="38" height="38" viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="50%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
          <linearGradient id="logoGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        <circle cx="19" cy="19" r="18" fill="url(#logoGrad)" />
        <circle cx="19" cy="19" r="18" fill="url(#logoGrad2)" />
        {/* Abstract N shape */}
        <path
          d="M11 27V11L19 24L27 11V27"
          stroke="white"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <circle cx="19" cy="19" r="2.5" fill="white" fillOpacity="0.9" />
      </svg>
    </motion.div>
    <div>
      <span style={{
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        fontWeight: 800,
        fontSize: '18px',
        background: 'linear-gradient(135deg, #2563EB, #7C3AED)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        letterSpacing: '-0.02em',
      }}>
        ToolNova
      </span>
      <span style={{
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        fontWeight: 800,
        fontSize: '18px',
        color: '#06B6D4',
        letterSpacing: '-0.02em',
        marginLeft: '1px',
      }}>AI</span>
    </div>
  </Link>
);

// ─── Mega Menu ─────────────────────────────────────────────────────────────────
const MegaMenu = ({ menu, isOpen, onClose }) => {
  const navigate = useNavigate();
  const { t, tTool } = useTranslation();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="mega-menu"
          initial={{ opacity: 0, y: -10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.98 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          onMouseLeave={onClose}
        >
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${menu.columns.length}, 1fr) 180px`, gap: '32px' }}>
            {menu.columns.map((col, i) => (
              <div key={i}>
                <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>
                  {t(headingKeys[col.heading]) || col.heading}
                </p>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {col.items.map((item) => (
                    <li key={item.name}>
                      <motion.button
                        whileHover={{ x: 4 }}
                        onClick={() => { navigate(item.path); onClose(); }}
                        style={{
                          background: 'none', border: 'none', cursor: 'pointer',
                          fontSize: '14px', fontWeight: 500, color: 'var(--text-secondary)',
                          padding: '6px 8px', borderRadius: '6px', width: '100%', textAlign: 'left',
                          fontFamily: 'inherit', transition: 'color 0.2s',
                        }}
                        onMouseEnter={e => e.target.style.color = '#2563EB'}
                        onMouseLeave={e => e.target.style.color = 'var(--text-secondary)'}
                      >
                        {tTool(item.name)}
                      </motion.button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            {/* Featured */}
            <div style={{ borderLeft: '1px solid var(--border-color)', paddingLeft: '24px' }}>
              <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>
                {t('mostPopular')}
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {menu.featured.map((item) => (
                  <motion.button
                    key={item.name}
                    whileHover={{ x: 4 }}
                    onClick={() => { navigate(item.path); onClose(); }}
                    style={{
                      background: 'var(--bg-secondary)', border: 'none', cursor: 'pointer',
                      borderRadius: '10px', padding: '12px', textAlign: 'left',
                      fontFamily: 'inherit', transition: 'all 0.2s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(37,99,235,0.08)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'var(--bg-secondary)'; }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span style={{ fontSize: '16px' }}>{item.icon}</span>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>{tTool(item.name)}</span>
                    </div>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>{tTool(item.desc)}</p>
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// ─── Main Navbar ───────────────────────────────────────────────────────────────
const Navbar = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const { mode } = useSelector(s => s.theme);
  const { isAuthenticated, user } = useSelector(s => s.auth);
  const { activeMegaMenu, mobileMenuOpen, language } = useSelector(s => s.ui);
  const { t } = useTranslation();
  const [scrolled, setScrolled] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const navRef = useRef(null);
  const langRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    dispatch(closeMobileMenu());
  }, [location, dispatch]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) {
        setLangDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    document.documentElement.dir = language === 'sa' ? 'rtl' : 'ltr';
  }, [language]);

  const navLinks = [
    { label: t('home'), path: '/' },
    { label: t('pdfTools'), megaMenu: 'pdf' },
    { label: t('imageTools'), megaMenu: 'image' },
    { label: t('converters'), path: '/tools?category=converter' },
    { label: t('zipTools'), path: '/tools?category=zip' },
    { label: t('utilities'), path: '/tools?category=utility' },
    { label: t('calculators'), megaMenu: 'calculators' },
    { label: t('dashboard'), path: '/dashboard', authRequired: true },
  ];

  const isActive = (path) => path && location.pathname === path;

  return (
    <header
      ref={navRef}
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
        transition: 'all 0.3s ease',
        background: scrolled ? 'var(--navbar-bg)' : 'transparent',
        backdropFilter: scrolled ? 'blur(24px)' : 'none',
        WebkitBackdropFilter: scrolled ? 'blur(24px)' : 'none',
        borderBottom: scrolled ? '1px solid var(--glass-border)' : '1px solid transparent',
        boxShadow: scrolled ? '0 4px 30px rgba(0,0,0,0.05)' : 'none',
      }}
    >
      <div className="container" style={{ display: 'flex', alignItems: 'center', height: '68px', gap: '8px' }}>
        <Logo />

        {/* Desktop Nav */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '2px', marginLeft: '24px', flex: 1 }} className="hide-mobile">
          {navLinks.map((link) => {
            if (link.authRequired && !isAuthenticated) return null;
            const hasMega = !!link.megaMenu;
            const active = isActive(link.path);

            return (
              <div
                key={link.label}
                style={{ position: 'relative' }}
                onMouseEnter={() => hasMega && dispatch(setActiveMegaMenu(link.megaMenu))}
                onMouseLeave={() => hasMega && dispatch(setActiveMegaMenu(null))}
              >
                {link.path ? (
                  <Link
                    to={link.path}
                    className="btn-ghost"
                    style={{
                      fontSize: '14px', fontWeight: active ? 600 : 500,
                      color: active ? '#2563EB' : 'var(--text-secondary)',
                      padding: '8px 12px',
                    }}
                  >
                    {link.label}
                    {active && (
                      <motion.div
                        layoutId="navIndicator"
                        style={{
                          position: 'absolute', bottom: 0, left: '12px', right: '12px',
                          height: '2px', background: 'linear-gradient(90deg, #2563EB, #7C3AED)',
                          borderRadius: '2px',
                        }}
                      />
                    )}
                  </Link>
                ) : (
                  <button
                    className="btn-ghost"
                    style={{
                      fontSize: '14px', fontWeight: 500,
                      color: activeMegaMenu === link.megaMenu ? '#2563EB' : 'var(--text-secondary)',
                      display: 'flex', alignItems: 'center', gap: '4px',
                      padding: '8px 12px', position: 'relative',
                    }}
                    onClick={() => navigate(link.path || `/tools?category=${link.megaMenu}`)}
                  >
                    {link.label}
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" style={{ transition: 'transform 0.2s', transform: activeMegaMenu === link.megaMenu ? 'rotate(180deg)' : 'none' }}>
                      <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    </svg>
                  </button>
                )}

                {hasMega && (
                  <MegaMenu
                    menu={navMegaMenus[link.megaMenu]}
                    isOpen={activeMegaMenu === link.megaMenu}
                    onClose={() => dispatch(setActiveMegaMenu(null))}
                  />
                )}
              </div>
            );
          })}
        </nav>

        {/* Right Side Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
          {/* Theme Toggle */}
          <motion.button
            className="btn-icon"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => dispatch(toggleTheme())}
            title="Toggle theme"
          >
            {mode === 'dark' ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" /><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </motion.button>

          {/* Language Dropdown */}
          <div ref={langRef} style={{ position: 'relative' }}>
            <motion.button
              className="btn-icon hide-mobile"
              whileHover={{ scale: 1.05 }}
              onClick={() => setLangDropdownOpen(!langDropdownOpen)}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                width: 'auto', padding: '8px 12px', fontSize: '13px',
                fontWeight: 600, border: '1px solid var(--border-color)',
                borderRadius: '12px', background: 'var(--bg-secondary)',
                color: 'var(--text-primary)', cursor: 'pointer'
              }}
              title="Change Language"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                <path d="M2 12h20" />
              </svg>
              <span>{language.toUpperCase()}</span>
            </motion.button>

            <AnimatePresence>
              {langDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  style={{
                    position: 'absolute', top: '48px', right: 0,
                    background: 'var(--card-bg)', border: '1px solid var(--border-color)',
                    borderRadius: '16px', padding: '6px', minWidth: '180px',
                    boxShadow: '0 16px 50px rgba(0,0,0,0.15)', zIndex: 1200,
                  }}
                >
                  {languages.map((lang) => {
                    const isSelected = language === lang.code;
                    return (
                      <button
                        key={lang.code}
                        onClick={() => {
                          dispatch(setLanguage(lang.code));
                          setLangDropdownOpen(false);
                        }}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '10px',
                          width: '100%', padding: '10px 12px', border: 'none',
                          borderRadius: '10px', background: isSelected ? '#2563EB' : 'transparent',
                          color: isSelected ? '#ffffff' : 'var(--text-primary)',
                          cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit',
                          fontSize: '14px', fontWeight: 500, transition: 'all 0.2s',
                        }}
                        onMouseEnter={e => {
                          if (!isSelected) {
                            e.currentTarget.style.background = 'var(--bg-secondary)';
                          }
                        }}
                        onMouseLeave={e => {
                          if (!isSelected) {
                            e.currentTarget.style.background = 'transparent';
                          }
                        }}
                      >
                        <span style={{
                          fontSize: '10px', fontWeight: 700,
                          padding: '2px 4px', borderRadius: '4px',
                          background: isSelected ? 'rgba(255,255,255,0.2)' : 'var(--bg-tertiary)',
                          color: isSelected ? '#ffffff' : 'var(--text-muted)',
                          minWidth: '22px', textAlign: 'center'
                        }}>
                          {lang.prefix}
                        </span>
                        <span>{lang.label}</span>
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Auth */}
          {isAuthenticated ? (
            <div style={{ position: 'relative' }}>
              <motion.button
                whileHover={{ scale: 1.05 }}
                onClick={() => setProfileOpen(!profileOpen)}
                style={{
                  width: '36px', height: '36px', borderRadius: '50%',
                  background: 'linear-gradient(135deg, #2563EB, #7C3AED)',
                  border: 'none', cursor: 'pointer', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                  color: 'white', fontWeight: 700, fontSize: '14px',
                }}
              >
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </motion.button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    style={{
                      position: 'absolute', top: '48px', right: 0,
                      background: 'var(--card-bg)', border: '1px solid var(--border-color)',
                      borderRadius: '14px', padding: '8px', minWidth: '200px',
                      boxShadow: '0 16px 50px rgba(0,0,0,0.15)', zIndex: 200,
                    }}
                  >
                    <div style={{ padding: '12px 12px 8px', borderBottom: '1px solid var(--border-color)', marginBottom: '8px' }}>
                      <p style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)', margin: 0 }}>{user?.name}</p>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>{user?.email}</p>
                    </div>
                    {[
                      { label: `📊 ${t('dashboard')}`, path: '/dashboard' },
                      { label: '⚙️ Settings', path: '/settings' },
                    ].map(item => (
                      <Link key={item.label} to={item.path} className="sidebar-item" style={{ fontSize: '13px' }} onClick={() => setProfileOpen(false)}>
                        {item.label}
                      </Link>
                    ))}
                    <button
                      onClick={() => { dispatch(logout()); setProfileOpen(false); }}
                      className="sidebar-item"
                      style={{ width: '100%', fontSize: '13px', color: '#EF4444', border: 'none', background: 'none' }}
                    >
                      🚪 {t('logout')}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => dispatch(openLoginModal())}
                className="btn-ghost hide-mobile"
                style={{ fontSize: '14px', fontWeight: 600, padding: '9px 16px' }}
              >
                {t('login')}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.03, boxShadow: '0 8px 30px rgba(37,99,235,0.5)' }}
                whileTap={{ scale: 0.97 }}
                onClick={() => dispatch(openSignupModal())}
                className="btn-primary"
                style={{ padding: '9px 20px', fontSize: '14px' }}
              >
                {t('getStarted')}
              </motion.button>
            </>
          )}

          {/* Mobile hamburger */}
          <motion.button
            className="btn-icon"
            whileTap={{ scale: 0.95 }}
            onClick={() => dispatch(toggleMobileMenu())}
            style={{ display: 'none' }}
            id="mobile-menu-btn"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              {mobileMenuOpen ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </>
              ) : (
                <>
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </>
              )}
            </svg>
          </motion.button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{
              background: 'var(--card-bg)', borderTop: '1px solid var(--border-color)',
              overflow: 'hidden',
            }}
          >
            <div className="container" style={{ padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {[
                { label: t('home'), path: '/' },
                { label: t('pdfTools'), path: '/tools?category=pdf' },
                { label: t('imageTools'), path: '/tools?category=image' },
                { label: t('zipTools'), path: '/tools?category=zip' },
                { label: t('utilities'), path: '/tools?category=utility' },
                { label: t('calculators'), path: '/tools?category=calculator' },
                { label: t('dashboard'), path: '/dashboard' },
              ].map(link => (
                <Link key={link.label} to={link.path} className="sidebar-item">
                  {link.label}
                </Link>
              ))}
              {!isAuthenticated && (
                <div style={{ display: 'flex', gap: '8px', marginTop: '8px', paddingTop: '12px', borderTop: '1px solid var(--border-color)' }}>
                  <button className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => dispatch(openLoginModal())}>{t('login')}</button>
                  <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => dispatch(openSignupModal())}>{t('getStarted')}</button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile CSS override */}
      <style>{`
        @media (max-width: 1024px) {
          nav { display: none !important; }
          #mobile-menu-btn { display: flex !important; }
        }
      `}</style>
    </header>
  );
};

export default Navbar;
