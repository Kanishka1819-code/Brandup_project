import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { PDFDocument } from 'pdf-lib';
import ToolPageLayout, { UploadZone, FileItem } from '../../../components/tools/ToolPageLayout';

const tool = {
  id: 'merge-pdf', name: 'Merge PDF', icon: '🔗', category: 'pdf', color: '#EF4444',
  description: 'Combine multiple PDF files into a single, organized document. Drag to reorder pages.',
};

const MergePDF = () => {
  const [files, setFiles] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);
  const [resultUrl, setResultUrl] = useState(null);

  const addFiles = (newFiles) => {
    const pdfs = newFiles.filter(f => f.type === 'application/pdf');
    if (pdfs.length !== newFiles.length) toast.error('Only PDF files are supported');
    setFiles(prev => [...prev, ...pdfs.map((f, i) => ({ file: f, id: Date.now() + i }))]);
    setDone(false); setResultUrl(null);
  };

  const removeFile = (id) => setFiles(prev => prev.filter(f => f.id !== id));

  const moveFile = (from, to) => {
    setFiles(prev => {
      const arr = [...prev];
      const [moved] = arr.splice(from, 1);
      arr.splice(to, 0, moved);
      return arr;
    });
  };

  const mergePDFs = async () => {
    if (files.length < 2) { toast.error('Please add at least 2 PDF files'); return; }
    setProcessing(true);
    try {
      const merged = await PDFDocument.create();
      for (const { file } of files) {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        const pages = await merged.copyPages(doc, doc.getPageIndices());
        pages.forEach(p => merged.addPage(p));
      }
      const mergedBytes = await merged.save();
      const blob = new Blob([mergedBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setResultUrl(url);
      setDone(true);
      toast.success('PDFs merged successfully! 🎉');
    } catch (err) {
      toast.error('Failed to merge PDFs: ' + err.message);
    } finally {
      setProcessing(false);
    }
  };

  const download = () => {
    const a = document.createElement('a');
    a.href = resultUrl;
    a.download = 'merged-toolnova.pdf';
    a.click();
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone
        onFiles={addFiles}
        accept={{ 'application/pdf': ['.pdf'] }}
        multiple={true}
        label="Drop PDF files here to merge"
        sublabel="Add as many PDFs as you need · Drag to reorder"
      />

      <AnimatePresence>
        {files.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text-primary)', margin: 0 }}>
                {files.length} file{files.length > 1 ? 's' : ''} selected
              </h3>
              <button onClick={() => { setFiles([]); setDone(false); setResultUrl(null); }} style={{ fontSize: '13px', color: '#EF4444', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
                Clear all
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
              {files.map((f, i) => (
                <div key={f.id} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 700, minWidth: '20px' }}>{i + 1}</span>
                  <div style={{ flex: 1 }}>
                    <FileItem
                      file={f.file}
                      onRemove={() => removeFile(f.id)}
                      status={processing ? 'processing' : done ? 'done' : undefined}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <button onClick={() => i > 0 && moveFile(i, i - 1)} disabled={i === 0} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '4px', width: '24px', height: '24px', cursor: i > 0 ? 'pointer' : 'default', opacity: i === 0 ? 0.4 : 1, fontSize: '12px' }}>▲</button>
                    <button onClick={() => i < files.length - 1 && moveFile(i, i + 1)} disabled={i === files.length - 1} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '4px', width: '24px', height: '24px', cursor: i < files.length - 1 ? 'pointer' : 'default', opacity: i === files.length - 1 ? 0.4 : 1, fontSize: '12px' }}>▼</button>
                  </div>
                </div>
              ))}
            </div>

            {!done ? (
              <motion.button
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={mergePDFs}
                disabled={processing || files.length < 2}
                className="btn-primary"
                style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '15px', opacity: processing || files.length < 2 ? 0.7 : 1 }}
              >
                {processing ? '⏳ Merging PDFs...' : `🔗 Merge ${files.length} PDFs`}
              </motion.button>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', gap: '10px' }}>
                <button onClick={download} className="btn-primary" style={{ flex: 1, justifyContent: 'center', padding: '14px', fontSize: '15px' }}>
                  ⬇️ Download Merged PDF
                </button>
                <button onClick={() => { setFiles([]); setDone(false); setResultUrl(null); }} className="btn-secondary" style={{ padding: '14px 20px' }}>
                  Start Over
                </button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Info box */}
      <div style={{ marginTop: '32px', padding: '20px', background: 'var(--bg-secondary)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
        <h4 style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)', margin: '0 0 8px' }}>How it works</h4>
        <ol style={{ fontSize: '13px', color: 'var(--text-muted)', paddingLeft: '18px', margin: 0, lineHeight: 2 }}>
          <li>Upload two or more PDF files</li>
          <li>Drag to reorder files in any sequence</li>
          <li>Click Merge and download the combined PDF</li>
        </ol>
      </div>
    </ToolPageLayout>
  );
};

export default MergePDF;
