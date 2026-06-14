import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { setActiveCategory, setSearchQuery } from '../../store/slices/uiSlice';
import { tools, toolCategories, getToolsByCategory, searchTools } from '../../data/tools';
import ToolCard from './ToolCard';
import { useTranslation } from '../../hooks/useTranslation';

const ToolGrid = ({ showTitle = true, limit = null }) => {
  const dispatch = useDispatch();
  const { activeCategory, searchQuery } = useSelector(s => s.ui);
  const { t } = useTranslation();

  const categoryKeys = {
    all: 'allTools',
    pdf: 'pdfTools',
    image: 'imageTools',
    zip: 'zipTools',
    utility: 'utilities',
    calculator: 'calculators',
    converter: 'converters',
  };

  const filteredTools = useMemo(() => {
    let result = searchQuery ? searchTools(searchQuery) : getToolsByCategory(activeCategory);
    return limit ? result.slice(0, limit) : result;
  }, [activeCategory, searchQuery, limit]);

  return (
    <section className="section" style={{ background: 'var(--bg-primary)' }}>
      <div className="container">
        {showTitle && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={{ textAlign: 'center', marginBottom: '48px' }}
          >
            <span className="badge badge-primary" style={{ marginBottom: '16px' }}>{t('gridBadge')}</span>
            <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: 'clamp(28px, 4vw, 44px)', letterSpacing: '-0.02em', color: 'var(--text-primary)', margin: '0 0 14px' }}>
              {t('gridTitle')}
            </h2>
            <p style={{ fontSize: '16px', color: 'var(--text-secondary)', maxWidth: '540px', margin: '0 auto', lineHeight: 1.6 }}>
              {t('gridSubtitle')}
            </p>
          </motion.div>
        )}

        {/* Category Tabs + Search */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '32px' }}>
          {/* Tabs */}
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', background: 'var(--bg-secondary)', padding: '4px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
            {toolCategories.map(cat => (
              <motion.button
                key={cat.id}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => { dispatch(setActiveCategory(cat.id)); dispatch(setSearchQuery('')); }}
                style={{
                  padding: '8px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer',
                  fontWeight: 600, fontSize: '13px', fontFamily: 'inherit', transition: 'all 0.2s',
                  background: activeCategory === cat.id ? 'linear-gradient(135deg, #2563EB, #7C3AED)' : 'transparent',
                  color: activeCategory === cat.id ? 'white' : 'var(--text-secondary)',
                  boxShadow: activeCategory === cat.id ? '0 2px 10px rgba(37,99,235,0.3)' : 'none',
                  display: 'flex', alignItems: 'center', gap: '6px',
                }}
              >
                {t(categoryKeys[cat.id]) || cat.label}
                <span style={{
                  fontSize: '11px', background: activeCategory === cat.id ? 'rgba(255,255,255,0.2)' : 'var(--bg-tertiary)',
                  padding: '1px 6px', borderRadius: '10px',
                  color: activeCategory === cat.id ? 'white' : 'var(--text-muted)',
                }}>
                  {cat.id === 'all' ? tools.length : tools.filter(t => t.category === cat.id).length}
                </span>
              </motion.button>
            ))}
          </div>

          {/* Search */}
          <div style={{ position: 'relative', minWidth: '240px' }}>
            <svg style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            <input
              className="input"
              type="text"
              placeholder={t('searchPlaceholder')}
              value={searchQuery}
              onChange={e => dispatch(setSearchQuery(e.target.value))}
              style={{ paddingLeft: '38px', paddingRight: '12px' }}
            />
          </div>
        </div>

        {/* Grid */}
        <AnimatePresence mode="wait">
          {filteredTools.length > 0 ? (
            <motion.div
              key={`${activeCategory}-${searchQuery}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                gap: '16px',
              }}
            >
              {filteredTools.map((tool, i) => (
                <ToolCard key={tool.id} tool={tool} index={i} />
              ))}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-muted)' }}
            >
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</div>
              <p style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>{t('noToolsFound')}</p>
              <p style={{ fontSize: '14px' }}>{t('tryDifferentSearch')}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* View All */}
        {limit && filteredTools.length >= limit && (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            style={{ textAlign: 'center', marginTop: '40px' }}
          >
            <a href="/tools" className="btn-secondary" style={{ display: 'inline-flex', padding: '13px 32px', fontSize: '15px' }}>
              {t('viewAllTools')}
            </a>
          </motion.div>
        )}
      </div>
    </section>
  );
};

export default ToolGrid;
