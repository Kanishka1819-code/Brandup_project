import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import HeroSection from '../components/hero/HeroSection';
import ToolGrid from '../components/tools/ToolGrid';
import { useTranslation } from '../hooks/useTranslation';

const FeaturesSection = () => {
  const { t } = useTranslation();

  const features = [
    { icon: '🔒', title: t('feat1Title'), desc: t('feat1Desc'), color: '#2563EB' },
    { icon: '⚡', title: t('feat2Title'), desc: t('feat2Desc'), color: '#7C3AED' },
    { icon: '🆓', title: t('feat3Title'), desc: t('feat3Desc'), color: '#10B981' },
    { icon: '📱', title: t('feat4Title'), desc: t('feat4Desc'), color: '#F59E0B' },
    { icon: '🌐', title: t('feat5Title'), desc: t('feat5Desc'), color: '#06B6D4' },
    { icon: '🤖', title: t('feat6Title'), desc: t('feat6Desc'), color: '#EF4444' },
  ];

  return (
    <section className="section" style={{ background: 'var(--bg-secondary)' }}>
      <div className="container">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ textAlign: 'center', marginBottom: '56px' }}>
          <span className="badge badge-success" style={{ marginBottom: '16px' }}>{t('whyBadge')}</span>
          <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: 'clamp(26px, 4vw, 42px)', letterSpacing: '-0.02em', color: 'var(--text-primary)', margin: '0 0 14px' }}>
            {t('whyTitle')}
          </h2>
          <p style={{ fontSize: '16px', color: 'var(--text-secondary)', maxWidth: '520px', margin: '0 auto' }}>
            {t('whySubtitle')}
          </p>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -4 }}
              className="card-hover"
              style={{ padding: '28px' }}
            >
              <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: `${f.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', marginBottom: '16px', border: `1px solid ${f.color}20` }}>
                {f.icon}
              </div>
              <h3 style={{ fontWeight: 700, fontSize: '16px', color: 'var(--text-primary)', margin: '0 0 8px' }}>{f.title}</h3>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: 1.7, margin: 0 }}>{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const PrivacySection = () => {
  const { t } = useTranslation();

  const checkItems = [
    t('privCheck1'),
    t('privCheck2'),
    t('privCheck3'),
    t('privCheck4'),
  ];

  const stats = [
    { label: t('stat1Label'), value: '0', desc: t('stat1Desc'), color: '#10B981' },
    { label: t('stat2Label'), value: '100%', desc: t('stat2Desc'), color: '#2563EB' },
    { label: t('stat3Label'), value: '0', desc: t('stat3Desc'), color: '#7C3AED' },
  ];

  return (
    <section className="section" style={{ background: 'var(--bg-primary)' }}>
      <div className="container">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          style={{
            background: 'linear-gradient(135deg, rgba(37,99,235,0.08), rgba(124,58,237,0.08))',
            border: '1px solid rgba(37,99,235,0.15)',
            borderRadius: '24px', padding: '56px 48px',
            display: 'flex', alignItems: 'center', gap: '48px', flexWrap: 'wrap',
          }}
        >
          <div style={{ flex: 1, minWidth: '280px' }}>
            <div style={{ fontSize: '48px', marginBottom: '20px' }}>🔐</div>
            <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: 'clamp(24px, 3vw, 36px)', letterSpacing: '-0.02em', color: 'var(--text-primary)', margin: '0 0 16px' }}>
              {t('privTitle')}
            </h2>
            <p style={{ fontSize: '16px', color: 'var(--text-secondary)', lineHeight: 1.7, margin: '0 0 28px' }}>
              {t('privSubtitle')}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {checkItems.map(item => (
                <div key={item} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', color: 'var(--text-primary)', fontWeight: 500 }}>
                  <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: 'rgba(16,185,129,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', color: '#10B981', fontWeight: 700, flexShrink: 0 }}>✓</div>
                  {item}
                </div>
              ))}
            </div>
          </div>
          <div style={{ flex: '0 0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {stats.map(stat => (
              <motion.div
                key={stat.label}
                whileHover={{ scale: 1.03 }}
                style={{ background: 'var(--card-bg)', borderRadius: '16px', padding: '20px 28px', border: '1px solid var(--border-color)', minWidth: '200px' }}
              >
                <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 900, fontSize: '36px', color: stat.color, margin: '0 0 2px' }}>{stat.value}</div>
                <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)', margin: 0 }}>{stat.label}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{stat.desc}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const AdSection = () => {
  const { t } = useTranslation();
  return (
    <div className="container" style={{ marginBottom: '0', padding: '0 24px 32px' }}>
      <div className="ad-banner ad-banner-content">
        {t('adBannerText')}
      </div>
    </div>
  );
};

const Home = () => {
  return (
    <div>
      <HeroSection />
      <AdSection />
      <ToolGrid showTitle={true} />
      <FeaturesSection />
      <PrivacySection />
    </div>
  );
};

export default Home;
