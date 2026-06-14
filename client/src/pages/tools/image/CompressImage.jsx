import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import imageCompression from 'browser-image-compression';
import ToolPageLayout, { UploadZone, FileItem } from '../../../components/tools/ToolPageLayout';

const tool = {
  id: 'compress-image', name: 'Compress Image', icon: '📉', category: 'image', color: '#7C3AED',
  description: 'Compress JPG, PNG, WEBP images by up to 80% without visible quality loss.',
};

const CompressImage = () => {
  const [files, setFiles] = useState([]);
  const [quality, setQuality] = useState(80);
  const [maxWidthHeight, setMaxWidthHeight] = useState(1920);
  const [results, setResults] = useState([]);
  const [processing, setProcessing] = useState(false);

  const addFiles = (newFiles) => {
    setFiles(newFiles.map((f, i) => ({ file: f, id: Date.now() + i })));
    setResults([]);
  };

  const formatSize = (bytes) => {
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const compress = async () => {
    if (!files.length) { toast.error('Please add images first'); return; }
    setProcessing(true);
    const options = {
      maxSizeMB: (100 - quality) / 100 * 5 + 0.2,
      maxWidthOrHeight: maxWidthHeight,
      useWebWorker: true,
      onProgress: () => {},
    };

    const newResults = [];
    for (const { file, id } of files) {
      try {
        const compressed = await imageCompression(file, options);
        const url = URL.createObjectURL(compressed);
        newResults.push({
          id, originalName: file.name, originalSize: file.size,
          compressedSize: compressed.size, url, blob: compressed,
          savings: Math.round((1 - compressed.size / file.size) * 100),
        });
      } catch {
        newResults.push({ id, error: true, originalName: file.name });
        toast.error(`Failed to compress ${file.name}`);
      }
    }
    setResults(newResults);
    setProcessing(false);
    const success = newResults.filter(r => !r.error);
    if (success.length) toast.success(`Compressed ${success.length} image(s)! 🎉`);
  };

  const downloadAll = () => {
    results.forEach(r => {
      if (r.error) return;
      const a = document.createElement('a');
      a.href = r.url;
      a.download = 'compressed-' + r.originalName;
      a.click();
    });
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone
        onFiles={addFiles}
        accept={{ 'image/*': ['.jpg', '.jpeg', '.png', '.webp', '.gif'] }}
        multiple={true}
        label="Drop images here to compress"
        sublabel="JPG, PNG, WEBP, GIF supported · Max 50MB per file"
      />

      {files.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: '20px' }}>
          {/* Settings */}
          <div style={{ background: 'var(--bg-secondary)', borderRadius: '12px', padding: '20px', marginBottom: '16px', border: '1px solid var(--border-color)' }}>
            <h4 style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)', margin: '0 0 16px' }}>Compression Settings</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                  Quality: {quality}%
                </label>
                <input type="range" min="10" max="95" value={quality} onChange={e => setQuality(+e.target.value)}
                  style={{ width: '100%', accentColor: '#7C3AED' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                  <span>Small file</span><span>High quality</span>
                </div>
              </div>
              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                  Max dimension: {maxWidthHeight}px
                </label>
                <select value={maxWidthHeight} onChange={e => setMaxWidthHeight(+e.target.value)} className="input" style={{ padding: '8px 12px' }}>
                  {[640, 1024, 1280, 1920, 2560, 4096].map(v => (
                    <option key={v} value={v}>{v}px</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* File list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
            {files.map(({ file, id }) => {
              const result = results.find(r => r.id === id);
              return (
                <div key={id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', background: 'var(--bg-secondary)', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                  {file.type.includes('image') && (
                    <img src={URL.createObjectURL(file)} alt="" style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '6px' }} />
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</p>
                    {result && !result.error ? (
                      <div style={{ display: 'flex', gap: '12px', fontSize: '12px', marginTop: '2px' }}>
                        <span style={{ color: 'var(--text-muted)' }}>{formatSize(result.originalSize)} → <strong style={{ color: '#10B981' }}>{formatSize(result.compressedSize)}</strong></span>
                        <span style={{ color: '#10B981', fontWeight: 700 }}>-{result.savings}%</span>
                      </div>
                    ) : (
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>{formatSize(file.size)}</p>
                    )}
                  </div>
                  {result && !result.error && (
                    <a href={result.url} download={'compressed-' + file.name} className="btn-primary" style={{ padding: '6px 14px', fontSize: '12px' }}>⬇️ Save</a>
                  )}
                  {processing && !result && <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }} />}
                  {result?.error && <span style={{ color: '#EF4444', fontSize: '18px' }}>✗</span>}
                </div>
              );
            })}
          </div>

          {!results.length ? (
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={compress} disabled={processing} className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '15px', opacity: processing ? 0.7 : 1 }}>
              {processing ? '⏳ Compressing...' : `📉 Compress ${files.length} Image(s)`}
            </motion.button>
          ) : (
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={downloadAll} className="btn-primary" style={{ flex: 1, justifyContent: 'center', padding: '14px', fontSize: '15px' }}>⬇️ Download All</button>
              <button onClick={() => { setFiles([]); setResults([]); }} className="btn-secondary" style={{ padding: '14px 20px' }}>New Images</button>
            </div>
          )}
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export default CompressImage;
