import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from '../../hooks/useTranslation';

const ToolCard = ({ tool, index = 0 }) => {
  const navigate = useNavigate();
  const { t, tTool } = useTranslation();

  const categoryColorMap = {
    pdf: '#EF4444',
    image: '#7C3AED',
    zip: '#F59E0B',
    utility: '#2563EB',
    calculator: '#10B981',
    converter: '#06B6D4',
  };

  const categoryKeys = {
    all: 'allTools',
    pdf: 'pdfTools',
    image: 'imageTools',
    zip: 'zipTools',
    utility: 'utilities',
    calculator: 'calculators',
    converter: 'converters',
  };

  const accentColor = categoryColorMap[tool.category] || '#2563EB';

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.04 }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      onClick={() => navigate(tool.path)}
      className={`tool-card ${tool.category}`}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && navigate(tool.path)}
      style={{ cursor: 'pointer' }}
    >
      {/* Accent top border via pseudo is in CSS; replicate with gradient div */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: '3px',
        background: `linear-gradient(90deg, ${accentColor}, ${accentColor}80)`,
        borderRadius: '16px 16px 0 0',
        opacity: 0, transition: 'opacity 0.3s',
      }} className="tool-card-accent" />

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '14px' }}>
        {/* Icon */}
        <div style={{
          width: '48px', height: '48px', borderRadius: '12px',
          background: `${accentColor}15`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '22px', flexShrink: 0,
          border: `1px solid ${accentColor}20`,
        }}>
          {tool.icon}
        </div>

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {tool.isNew && (
            <span style={{
              fontSize: '9px', fontWeight: 800, padding: '3px 8px', borderRadius: '4px',
              background: 'rgba(16,185,129,0.1)', color: '#10B981', textTransform: 'uppercase', letterSpacing: '0.08em',
              border: '1px solid rgba(16,185,129,0.2)',
            }}>{t('badgeNew', 'NEW')}</span>
          )}
          {tool.popular && (
            <span style={{
              fontSize: '9px', fontWeight: 800, padding: '3px 8px', borderRadius: '4px',
              background: `${accentColor}10`, color: accentColor, textTransform: 'uppercase', letterSpacing: '0.08em',
              border: `1px solid ${accentColor}20`,
            }}>{t('badgeHot', 'HOT')}</span>
          )}
        </div>
      </div>

      <h3 style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text-primary)', margin: '0 0 8px', lineHeight: 1.3 }}>
        {tTool(tool.name)}
      </h3>
      <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.6, margin: '0 0 16px', flexGrow: 1 }}>
        {tTool(tool.description)}
      </p>

      {/* Launch button */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{
          fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)',
          background: 'var(--bg-secondary)', padding: '3px 10px', borderRadius: '20px',
        }}>
          {t(categoryKeys[tool.category]) || tool.category}
        </span>
        <motion.div
          whileHover={{ x: 4 }}
          style={{
            display: 'flex', alignItems: 'center', gap: '4px',
            color: accentColor, fontSize: '13px', fontWeight: 700,
          }}
        >
          {t('useTool', 'Use Tool')}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </motion.div>
      </div>

      <style>{`
        .tool-card:hover .tool-card-accent { opacity: 1 !important; }
      `}</style>
    </motion.div>
  );
};

export default ToolCard;
