import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useTranslation } from '../../hooks/useTranslation';

// ─── File Upload Zone ─────────────────────────────────────────────────────────
export const UploadZone = ({ onFiles, accept, multiple = true, maxSize = 50, label, sublabel }) => {
  const { t } = useTranslation();

  const onDrop = useCallback((accepted, rejected) => {
    if (rejected.length) {
      rejected.forEach(f => {
        f.errors.forEach(e => toast.error(e.message));
      });
    }
    if (accepted.length) onFiles(accepted);
  }, [onFiles]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept, multiple, maxSize: maxSize * 1024 * 1024,
  });

  const formattedSublabel = sublabel || t('maxSizeText', 'Max {maxSize}MB per file · {multipleText}')
    .replace('{maxSize}', maxSize)
    .replace('{multipleText}', multiple ? t('multipleSupported', 'Multiple files supported') : t('singleFileSupported', 'Single file'));

  return (
    <div {...getRootProps()} className={`upload-zone ${isDragActive ? 'active' : ''}`}>
      <input {...getInputProps()} />
      <div style={{ fontSize: '40px', marginBottom: '12px' }}>
        {isDragActive ? '📂' : '⬆️'}
      </div>
      <p style={{ fontWeight: 700, fontSize: '16px', color: 'var(--text-primary)', margin: '0 0 6px' }}>
        {isDragActive ? t('dropFilesHere', 'Drop files here...') : (label || t('dropFilesDefault', 'Drop files here or click to browse'))}
      </p>
      <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
        {formattedSublabel}
      </p>
    </div>
  );
};

// ─── File Item ────────────────────────────────────────────────────────────────
export const FileItem = ({ file, onRemove, status, progress }) => {
  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 10 }}
      style={{
        display: 'flex', alignItems: 'center', gap: '12px',
        padding: '12px 16px', background: 'var(--bg-secondary)',
        borderRadius: '10px', border: '1px solid var(--border-color)',
      }}
    >
      <div style={{ fontSize: '22px', flexShrink: 0 }}>
        {file.type?.includes('pdf') ? '📄' : file.type?.includes('image') ? '🖼️' : file.type?.includes('zip') ? '📦' : '📄'}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</p>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>{formatSize(file.size)}</p>
        {progress !== undefined && (
          <div className="progress-bar" style={{ marginTop: '6px' }}>
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        )}
      </div>
      {status === 'done' && <span style={{ color: '#10B981', fontSize: '18px', flexShrink: 0 }}>✓</span>}
      {status === 'error' && <span style={{ color: '#EF4444', fontSize: '18px', flexShrink: 0 }}>✗</span>}
      {status === 'processing' && <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px', flexShrink: 0 }} />}
      {onRemove && !status && (
        <button onClick={onRemove} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '18px', lineHeight: 1, flexShrink: 0, padding: '2px' }} title="Remove">×</button>
      )}
    </motion.div>
  );
};

// ─── Privacy Badge ─────────────────────────────────────────────────────────────
export const PrivacyBadge = () => {
  const { t } = useTranslation();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '10px', width: 'fit-content' }}>
      <span style={{ fontSize: '16px' }}>🔒</span>
      <span style={{ fontSize: '13px', fontWeight: 600, color: '#10B981' }}>{t('trustNoUpload', 'Your files never leave your device')}</span>
    </div>
  );
};

// ─── Tool Page Layout ─────────────────────────────────────────────────────────
const ToolPageLayout = ({ tool, children }) => {
  const { t, tTool } = useTranslation();

  React.useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [tool?.id]);

  const categoryColorMap = {
    pdf: '#EF4444', image: '#7C3AED', zip: '#F59E0B',
    utility: '#2563EB', calculator: '#10B981', converter: '#06B6D4',
  };

  const categoryKeys = {
    pdf: 'pdfTools',
    image: 'imageTools',
    zip: 'zipTools',
    utility: 'utilities',
    calculator: 'calculators',
    converter: 'converters',
  };

  const color = tool?.color || categoryColorMap[tool?.category] || '#2563EB';

  return (
    <div style={{ paddingTop: '68px', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ background: `linear-gradient(135deg, ${color}10, ${color}05)`, borderBottom: '1px solid var(--border-color)', padding: '40px 0' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '20px', flexWrap: 'wrap' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '16px', background: `${color}15`, border: `1.5px solid ${color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', flexShrink: 0 }}>
              {tool?.icon}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <Link to="/tools" style={{ fontSize: '13px', color: 'var(--text-muted)', textDecoration: 'none' }}>{t('allTools', 'Tools')}</Link>
                <span style={{ color: 'var(--text-muted)' }}>›</span>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{t(categoryKeys[tool?.category]) || tool?.category}</span>
              </div>
              <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: 'clamp(22px, 3vw, 32px)', color: 'var(--text-primary)', margin: '0 0 8px', letterSpacing: '-0.02em' }}>
                {tTool(tool?.name)}
              </h1>
              <p style={{ fontSize: '15px', color: 'var(--text-secondary)', margin: '0 0 12px', maxWidth: '520px' }}>
                {tTool(tool?.description)}
              </p>
              <PrivacyBadge />
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container" style={{ padding: '40px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '32px' }}>
          <div>{children}</div>
          {/* Sidebar Ad */}
          <div>
            <div className="ad-banner ad-banner-sidebar">
              {t('advertisement')}<br />{t('sidebarAd', 'Sidebar (300×250)')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ToolPageLayout;
