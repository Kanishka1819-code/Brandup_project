import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useDispatch } from 'react-redux';
import { openSignupModal } from '../../store/slices/uiSlice';

const Footer = () => {
  const dispatch = useDispatch();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (email) { setSubscribed(true); setEmail(''); }
  };

  const footerLinks = {
    Products: [
      { label: 'PDF Tools', path: '/tools?category=pdf' },
      { label: 'Image Tools', path: '/tools?category=image' },
      { label: 'ZIP Tools', path: '/tools?category=zip' },
      { label: 'Utilities', path: '/tools?category=utility' },
      { label: 'Calculators', path: '/tools?category=calculator' },
    ],
    Company: [
      { label: 'About Us', path: '/about' },
      { label: 'Blog', path: '/blog' },
      { label: 'Careers', path: '/careers' },
      { label: 'Contact', path: '/contact' },
    ],
    Legal: [
      { label: 'Privacy Policy', path: '/privacy' },
      { label: 'Terms of Service', path: '/terms' },
      { label: 'Cookie Policy', path: '/cookies' },
      { label: 'Security', path: '/security' },
    ],
    Resources: [
      { label: 'Documentation', path: '/docs' },
      { label: 'API Reference', path: '/api' },
      { label: 'Status', path: '/status' },
      { label: 'Changelog', path: '/changelog' },
    ],
  };

  const socialLinks = [
    { label: 'Twitter', icon: '𝕏', href: 'https://twitter.com' },
    { label: 'GitHub', icon: '⌨', href: 'https://github.com' },
    { label: 'LinkedIn', icon: 'in', href: 'https://linkedin.com' },
    { label: 'Facebook', icon: 'f', href: 'https://facebook.com' },
    { label: 'Instagram', icon: '📸', href: 'https://instagram.com' },
  ];

  return (
    <footer style={{ background: 'var(--bg-secondary)', borderTop: '1px solid var(--border-color)', marginTop: 'auto' }}>
      {/* CTA Strip */}
      <div style={{ background: 'linear-gradient(135deg, #2563EB, #7C3AED)', padding: '60px 0' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: 'clamp(24px, 4vw, 40px)', color: 'white', margin: '0 0 12px' }}>
              Ready to work smarter?
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '16px', margin: '0 0 28px' }}>
              Join 500,000+ people using ToolNova AI every day. Always free, always private.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <motion.button
                whileHover={{ scale: 1.05 }}
                onClick={() => dispatch(openSignupModal())}
                style={{
                  background: 'white', color: '#2563EB', padding: '14px 32px',
                  borderRadius: '12px', fontWeight: 700, fontSize: '16px', border: 'none', cursor: 'pointer',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
                }}
              >
                Get Started Free →
              </motion.button>
              <Link to="/tools" style={{
                background: 'rgba(255,255,255,0.15)', color: 'white', padding: '14px 32px',
                borderRadius: '12px', fontWeight: 600, fontSize: '16px', border: '1px solid rgba(255,255,255,0.3)',
                textDecoration: 'none', backdropFilter: 'blur(10px)',
              }}>
                Browse Tools
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="container" style={{ padding: '64px 24px 0' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '280px repeat(4, 1fr)', gap: '48px', flexWrap: 'wrap' }}>
          {/* Brand */}
          <div>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', marginBottom: '16px' }}>
              <svg width="32" height="32" viewBox="0 0 38 38" fill="none">
                <defs>
                  <linearGradient id="footerLogoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#2563EB" />
                    <stop offset="100%" stopColor="#7C3AED" />
                  </linearGradient>
                </defs>
                <circle cx="19" cy="19" r="18" fill="url(#footerLogoGrad)" />
                <path d="M11 27V11L19 24L27 11V27" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <circle cx="19" cy="19" r="2.5" fill="white" fillOpacity="0.9" />
              </svg>
              <span style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: '17px', background: 'linear-gradient(135deg, #2563EB, #7C3AED)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                ToolNova AI
              </span>
            </Link>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1.7, marginBottom: '20px' }}>
              Privacy First. Powerful Tools. Unlimited Productivity. 100+ browser-based tools that never touch your files on a server.
            </p>

            {/* Newsletter */}
            <div style={{ marginBottom: '24px' }}>
              <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '10px' }}>
                📧 Stay updated
              </p>
              {subscribed ? (
                <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '10px', padding: '10px 14px', color: '#10B981', fontSize: '13px', fontWeight: 600 }}>
                  ✓ Thanks for subscribing!
                </div>
              ) : (
                <form onSubmit={handleNewsletter} style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="email"
                    placeholder="Your email..."
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="input"
                    style={{ flex: 1, padding: '10px 12px', fontSize: '13px' }}
                  />
                  <button type="submit" className="btn-primary" style={{ padding: '10px 16px', fontSize: '13px', whiteSpace: 'nowrap' }}>
                    Join
                  </button>
                </form>
              )}
            </div>

            {/* Socials */}
            <div style={{ display: 'flex', gap: '8px' }}>
              {socialLinks.map(social => (
                <motion.a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={social.label}
                  whileHover={{ scale: 1.2, y: -2 }}
                  style={{
                    width: '36px', height: '36px', borderRadius: '8px',
                    background: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '14px', fontWeight: 700, color: 'var(--text-secondary)',
                    textDecoration: 'none', border: '1px solid var(--border-color)',
                  }}
                >
                  {social.icon}
                </motion.a>
              ))}
            </div>
          </div>

          {/* Link Columns */}
          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section}>
              <p style={{ fontWeight: 700, fontSize: '13px', color: 'var(--text-primary)', marginBottom: '16px', letterSpacing: '0.02em' }}>
                {section}
              </p>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {links.map(link => (
                  <li key={link.label}>
                    <Link
                      to={link.path}
                      style={{ color: 'var(--text-muted)', fontSize: '14px', textDecoration: 'none', transition: 'color 0.2s' }}
                      onMouseEnter={e => e.target.style.color = '#2563EB'}
                      onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div style={{
          borderTop: '1px solid var(--border-color)', marginTop: '48px',
          padding: '24px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px',
        }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
            © 2025 ToolNova AI. All rights reserved. Built with ❤️ for productivity.
          </p>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            {['Privacy', 'Terms', 'Cookies'].map(item => (
              <Link key={item} to={`/${item.toLowerCase()}`} style={{ color: 'var(--text-muted)', fontSize: '13px', textDecoration: 'none' }}>
                {item}
              </Link>
            ))}
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', background: 'rgba(16,185,129,0.1)', color: '#10B981', padding: '3px 8px', borderRadius: '4px', fontWeight: 600 }}>
              🔒 100% Secure
            </span>
          </div>
        </div>
      </div>

      {/* Ad Banner Footer */}
      <div className="container" style={{ padding: '0 24px 24px' }}>
        <div className="ad-banner ad-banner-footer">
          Advertisement · Footer Banner (728×90)
        </div>
      </div>

      <style>{`
        @media (max-width: 1024px) {
          footer > div:nth-child(2) > div:first-child > div:first-child {
            grid-template-columns: 1fr 1fr !important;
          }
        }
        @media (max-width: 640px) {
          footer > div:nth-child(2) > div:first-child > div:first-child {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </footer>
  );
};

export default Footer;
