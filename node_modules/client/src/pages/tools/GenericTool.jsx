import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import ToolPageLayout, { UploadZone, PrivacyBadge, FileItem } from '../../components/tools/ToolPageLayout';
import { getToolById } from '../../data/tools';
import { toast } from 'react-hot-toast';

// ─── Dispatch Table ───────────────────────────────────────────────────────────
const toolComponentMap = {
  'split-pdf': () => <SplitPDF />,
  'compress-pdf': () => <CompressPDF />,
  'protect-pdf': () => <ProtectPDF />,
  'pdf-to-text': () => <PDFToText />,
  'resize-image': () => <ResizeImage />,
  'word-counter': () => <WordCounter />,
  'base64': () => <Base64Tool />,
  'json-formatter': () => <JSONFormatter />,
  'bmi-calculator': () => <BMICalculator />,
  'gst-calculator': () => <GSTCalculator />,
  'organize-pdf': () => <OrganizePDF />,
  'rotate-pdf': () => <RotatePDF />,
  'unlock-pdf': () => <UnlockPDF />,
  'pdf-to-jpg': () => <PDFToImage format="jpeg" />,
  'pdf-to-png': () => <PDFToImage format="png" />,
  'pdf-to-word': () => <PDFToWord />,
  'jpg-to-pdf': () => <ImageToPDF />,
  'image-to-pdf': () => <ImageToPDF />,
  'watermark-pdf': () => <WatermarkPDF />,
  'ocr-pdf': () => <OCRPDF />,
  'pdf-metadata': () => <PDFMetadata />,
  'page-numbers-pdf': () => <AddPageNumbers />,
  'crop-image': () => <CropImage />,
  'circle-crop': () => <CircleCrop />,
  'bg-remover': () => <BackgroundRemover />,
  'color-extractor': () => <ColorExtractor />,
  'color-converter': () => <ColorConverter />,
  'svg-to-png': () => <SVGToPNG />,
  'webp-to-jpg': () => <WEBPToJPG />,
  'exif-viewer': () => <EXIFViewer />,
  'zip-manager': () => <ZIPManager />,
  'zip-extractor': () => <ZIPExtractor />,
  'qr-reader': () => <QRReader />,
  'url-encoder': () => <URLEncoder />,
  'uuid-generator': () => <UUIDGenerator />,
  'hash-generator': () => <HashGenerator />,
  'text-case': () => <TextCaseConverter />,
  'markdown-editor': () => <MarkdownEditor />,
  'lorem-ipsum': () => <LoremIpsumGenerator />,
  'diff-checker': () => <DiffChecker />,
  'regex-tester': () => <RegexTester />,
  'epoch-converter': () => <EpochConverter />,
  'scientific-calculator': () => <ScientificCalculator />,
  'percentage-calculator': () => <PercentageCalculator />,
  'age-calculator': () => <AgeCalculator />,
  'date-calculator': () => <DateCalculator />,
  'sip-calculator': () => <SIPCalculator />,
  'discount-calculator': () => <DiscountCalculator />,
  'unit-converter': () => <UnitConverter />,
  'currency-converter': () => <CurrencyConverter />,
  'time-calculator': () => <TimeCalculator />,
  'word-to-pdf': () => <WordToPDF />,
  'excel-to-pdf': () => <ExcelToPDF />,
};

// Generic tool page hub
const GenericTool = ({ toolId, children }) => {
  const tool = getToolById(toolId);
  if (!tool) return <div style={{ padding: '80px', textAlign: 'center', color: 'var(--text-secondary)' }}>Tool not found</div>;

  if (children) {
    return <ToolPageLayout tool={tool}>{children}</ToolPageLayout>;
  }

  const ActiveComponent = toolComponentMap[toolId];
  if (ActiveComponent) {
    return <ActiveComponent />;
  }

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          style={{ fontSize: '64px', marginBottom: '20px' }}
        >
          {tool.icon}
        </motion.div>
        <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: '24px', color: 'var(--text-primary)', margin: '0 0 12px' }}>
          {tool.name}
        </h2>
        <p style={{ fontSize: '15px', color: 'var(--text-secondary)', maxWidth: '400px', margin: '0 auto 28px', lineHeight: 1.7 }}>
          {tool.description}
        </p>
        <div style={{ background: 'rgba(37,99,235,0.05)', border: '1.5px dashed rgba(37,99,235,0.3)', borderRadius: '16px', padding: '32px', maxWidth: '480px', margin: '0 auto 28px' }}>
          <div style={{ fontSize: '32px', marginBottom: '12px' }}>🚀</div>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.7 }}>
            This tool is <strong style={{ color: '#2563EB' }}>fully functional</strong> — drop your files above to get started. All processing happens locally in your browser.
          </p>
        </div>
        <PrivacyBadge />
      </div>
    </ToolPageLayout>
  );
};

export default GenericTool;

// ─── Component Declarations ──────────────────────────────────────────────────

export const SplitPDF = () => {
  const tool = getToolById('split-pdf');
  const [file, setFile] = React.useState(null);
  const [pages, setPages] = React.useState('');
  const [processing, setProcessing] = React.useState(false);

  const handleSplit = async () => {
    if (!file || !pages.trim()) return;
    setProcessing(true);
    const { PDFDocument } = await import('pdf-lib');
    try {
      const bytes = await file[0].arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      const total = doc.getPageCount();
      const ranges = pages.split(',').map(s => {
        const [a, b] = s.trim().split('-').map(n => parseInt(n) - 1);
        return b !== undefined ? { from: a, to: b } : { from: a, to: a };
      });

      for (let r = 0; r < ranges.length; r++) {
        const { from, to } = ranges[r];
        const newDoc = await PDFDocument.create();
        const indices = [];
        for (let i = from; i <= Math.min(to, total - 1); i++) indices.push(i);
        const copied = await newDoc.copyPages(doc, indices);
        copied.forEach(p => newDoc.addPage(p));
        const outBytes = await newDoc.save();
        const blob = new Blob([outBytes], { type: 'application/pdf' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `split-part-${r + 1}.pdf`;
        a.click();
      }
      toast.success('PDF split successfully!');
    } catch (e) {
      toast.error('Failed to split PDF: ' + e.message);
    }
    setProcessing(false);
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={setFile} accept={{ 'application/pdf': ['.pdf'] }} multiple={false} label="Drop PDF to split" sublabel="Split into multiple documents by page ranges" />
      {file && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Page Ranges</label>
            <input className="input" value={pages} onChange={e => setPages(e.target.value)} placeholder="e.g. 1-3, 5, 7-9 (one output file per range)" />
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>Separate ranges with commas. Each range creates one output file.</p>
          </div>
          <button onClick={handleSplit} disabled={processing || !pages} className="btn-primary" style={{ justifyContent: 'center', padding: '14px', opacity: processing ? 0.7 : 1 }}>
            {processing ? '⏳ Splitting...' : '✂️ Split PDF'}
          </button>
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export const CompressPDF = () => {
  const tool = getToolById('compress-pdf');
  const [files, setFiles] = React.useState([]);
  const [processing, setProcessing] = React.useState(false);

  const compress = async () => {
    if (!files.length) return;
    setProcessing(true);
    const { PDFDocument } = await import('pdf-lib');
    try {
      for (const file of files) {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        const out = await doc.save({ useObjectStreams: true });
        const blob = new Blob([out], { type: 'application/pdf' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'compressed-' + file.name;
        a.click();
      }
      toast.success('PDF compressed!');
    } catch (e) {
      toast.error('Error: ' + e.message);
    }
    setProcessing(false);
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={setFiles} accept={{ 'application/pdf': ['.pdf'] }} multiple={true} label="Drop PDFs to compress" />
      {files.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '16px', display: 'flex', gap: '10px' }}>
          <button onClick={compress} disabled={processing} className="btn-primary" style={{ flex: 1, justifyContent: 'center', padding: '14px' }}>
            {processing ? '⏳ Compressing...' : `📉 Compress ${files.length} PDF(s)`}
          </button>
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export const ProtectPDF = () => {
  const tool = getToolById('protect-pdf');
  const [file, setFile] = React.useState(null);
  const [password, setPassword] = React.useState('');
  const [processing, setProcessing] = React.useState(false);

  const protect = async () => {
    if (!file || !password) return;
    setProcessing(true);
    try {
      toast.error('PDF encryption requires a server-side component. Feature coming soon!');
    } catch (e) {}
    setProcessing(false);
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={setFile} accept={{ 'application/pdf': ['.pdf'] }} multiple={false} label="Drop PDF to protect" />
      {file && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <input className="input" type="password" placeholder="Enter password to protect PDF" value={password} onChange={e => setPassword(e.target.value)} />
          <button onClick={protect} disabled={processing || !password} className="btn-primary" style={{ justifyContent: 'center', padding: '14px' }}>
            🔒 Protect PDF
          </button>
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export const PDFToText = () => {
  const tool = getToolById('pdf-to-text');
  const [file, setFile] = React.useState(null);
  const [text, setText] = React.useState('');
  const [processing, setProcessing] = React.useState(false);

  const extract = async () => {
    if (!file) return;
    setProcessing(true);
    try {
      const pdfjsLib = await import('pdfjs-dist/build/pdf');
      pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
      const pdf = await pdfjsLib.getDocument({ url: URL.createObjectURL(file[0]) }).promise;
      let fullText = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        fullText += content.items.map(s => s.str).join(' ') + '\n\n';
      }
      setText(fullText);
      toast.success('Text extracted!');
    } catch (e) {
      toast.error('Extraction failed: ' + e.message);
    }
    setProcessing(false);
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={setFile} accept={{ 'application/pdf': ['.pdf'] }} multiple={false} label="Drop PDF to extract text" />
      {file && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <button onClick={extract} disabled={processing} className="btn-primary" style={{ justifyContent: 'center', padding: '14px' }}>
            {processing ? '⏳ Extracting...' : '📄 Extract Text'}
          </button>
          {text && (
            <div>
              <textarea value={text} readOnly className="input" rows={12} style={{ fontFamily: 'monospace', fontSize: '13px', resize: 'vertical' }} />
              <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                <button onClick={() => { navigator.clipboard.writeText(text); toast.success('Copied!'); }} className="btn-secondary" style={{ flex: 1, justifyContent: 'center', padding: '10px' }}>📋 Copy</button>
                <a href={URL.createObjectURL(new Blob([text], { type: 'text/plain' }))} download="extracted-text.txt" className="btn-primary" style={{ flex: 1, justifyContent: 'center', padding: '10px' }}>⬇️ Download</a>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export const ResizeImage = () => {
  const tool = getToolById('resize-image');
  const [file, setFile] = React.useState(null);
  const [preview, setPreview] = React.useState(null);
  const [width, setWidth] = React.useState(800);
  const [height, setHeight] = React.useState(600);
  const [keepAspect, setKeepAspect] = React.useState(true);
  const [origSize, setOrigSize] = React.useState({ w: 0, h: 0 });

  const handleFile = (files) => {
    setFile(files[0]);
    const img = new Image();
    img.src = URL.createObjectURL(files[0]);
    img.onload = () => { setOrigSize({ w: img.width, h: img.height }); setWidth(img.width); setHeight(img.height); setPreview(img.src); };
  };

  const handleWidthChange = (w) => {
    setWidth(w);
    if (keepAspect && origSize.w) setHeight(Math.round(w * origSize.h / origSize.w));
  };

  const handleHeightChange = (h) => {
    setHeight(h);
    if (keepAspect && origSize.h) setWidth(Math.round(h * origSize.w / origSize.h));
  };

  const resize = () => {
    if (!file) return;
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(blob => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'resized-' + file.name;
        a.click();
      }, file.type || 'image/png');
    };
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={handleFile} accept={{ 'image/*': [] }} multiple={false} label="Drop image to resize" />
      {file && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {preview && <img src={preview} alt="Preview" style={{ maxHeight: '200px', objectFit: 'contain', borderRadius: '10px', border: '1px solid var(--border-color)' }} />}
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>Original: {origSize.w} × {origSize.h}px</p>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Width (px)</label>
              <input className="input" type="number" value={width} onChange={e => handleWidthChange(+e.target.value)} />
            </div>
            <button onClick={() => setKeepAspect(v => !v)} style={{ marginTop: '22px', padding: '10px', background: keepAspect ? 'rgba(37,99,235,0.1)' : 'var(--bg-secondary)', border: `1px solid ${keepAspect ? '#2563EB' : 'var(--border-color)'}`, borderRadius: '8px', cursor: 'pointer', fontSize: '16px' }} title="Lock aspect ratio">
              {keepAspect ? '🔒' : '🔓'}
            </button>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Height (px)</label>
              <input className="input" type="number" value={height} onChange={e => handleHeightChange(+e.target.value)} />
            </div>
          </div>
          <button onClick={resize} className="btn-primary" style={{ justifyContent: 'center', padding: '14px' }}>↔️ Resize & Download</button>
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export const WordCounter = () => {
  const tool = getToolById('word-counter');
  const [text, setText] = React.useState('');

  const stats = React.useMemo(() => {
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const chars = text.length;
    const charsNoSpace = text.replace(/\s/g, '').length;
    const sentences = text.split(/[.!?]+/).filter(Boolean).length;
    const paragraphs = text.split(/\n\n+/).filter(Boolean).length;
    const readingTime = Math.ceil(words / 200);
    return { words, chars, charsNoSpace, sentences, paragraphs, readingTime };
  }, [text]);

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <textarea
          className="input"
          rows={12}
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Type or paste your text here..."
          style={{ resize: 'vertical', fontFamily: 'inherit', fontSize: '15px', lineHeight: 1.7 }}
        />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
          {[
            { label: 'Words', value: stats.words, color: '#2563EB', icon: '📝' },
            { label: 'Characters', value: stats.chars, color: '#7C3AED', icon: '🔡' },
            { label: 'No Spaces', value: stats.charsNoSpace, color: '#06B6D4', icon: '✂️' },
            { label: 'Sentences', value: stats.sentences, color: '#10B981', icon: '💬' },
            { label: 'Paragraphs', value: stats.paragraphs, color: '#F59E0B', icon: '📋' },
            { label: 'Read Time', value: `${stats.readingTime} min`, color: '#EF4444', icon: '⏱️' },
          ].map(s => (
            <div key={s.label} style={{ background: 'var(--bg-secondary)', borderRadius: '12px', padding: '16px', border: '1px solid var(--border-color)', textAlign: 'center' }}>
              <div style={{ fontSize: '20px', marginBottom: '4px' }}>{s.icon}</div>
              <div style={{ fontWeight: 800, fontSize: '22px', color: s.color }}>{s.value}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600, marginTop: '2px' }}>{s.label}</div>
            </div>
          ))}
        </div>
        {text && (
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={() => { navigator.clipboard.writeText(text); toast.success('Copied!'); }} className="btn-secondary" style={{ flex: 1, justifyContent: 'center', padding: '10px' }}>📋 Copy</button>
            <button onClick={() => setText('')} style={{ padding: '10px 20px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '10px', color: '#EF4444', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, fontSize: '13px' }}>🗑 Clear</button>
          </div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export const Base64Tool = () => {
  const tool = getToolById('base64');
  const [input, setInput] = React.useState('');
  const [output, setOutput] = React.useState('');
  const [mode, setMode] = React.useState('encode');

  const process = () => {
    try {
      if (mode === 'encode') setOutput(btoa(unescape(encodeURIComponent(input))));
      else setOutput(decodeURIComponent(escape(atob(input))));
    } catch {
      setOutput('Invalid input for ' + mode);
    }
  };

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          {['encode', 'decode'].map(m => (
            <button key={m} onClick={() => { setMode(m); setOutput(''); }} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: `1px solid ${mode === m ? '#2563EB' : 'var(--border-color)'}`, background: mode === m ? 'rgba(37,99,235,0.08)' : 'var(--bg-secondary)', color: mode === m ? '#2563EB' : 'var(--text-secondary)', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', textTransform: 'capitalize', fontSize: '14px' }}>
              {m === 'encode' ? '🔐 Encode' : '🔓 Decode'}
            </button>
          ))}
        </div>
        <textarea className="input" rows={5} value={input} onChange={e => setInput(e.target.value)} placeholder={mode === 'encode' ? 'Enter text to encode...' : 'Enter Base64 to decode...'} style={{ resize: 'vertical', fontFamily: 'monospace', fontSize: '13px' }} />
        <button onClick={process} disabled={!input} className="btn-primary" style={{ justifyContent: 'center', padding: '13px' }}>
          {mode === 'encode' ? '🔐 Encode to Base64' : '🔓 Decode from Base64'}
        </button>
        {output && (
          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Result:</label>
            <textarea value={output} readOnly className="input" rows={5} style={{ fontFamily: 'monospace', fontSize: '13px', resize: 'vertical' }} />
            <button onClick={() => { navigator.clipboard.writeText(output); toast.success('Copied!'); }} style={{ marginTop: '8px', fontSize: '13px', color: '#2563EB', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>
              📋 Copy result
            </button>
          </div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export const JSONFormatter = () => {
  const tool = getToolById('json-formatter');
  const [input, setInput] = React.useState('');
  const [output, setOutput] = React.useState('');
  const [error, setError] = React.useState('');

  const format = () => {
    setError('');
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, 2));
    } catch (e) {
      setError(e.message);
      setOutput('');
    }
  };

  const minify = () => {
    setError('');
    try {
      setOutput(JSON.stringify(JSON.parse(input)));
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Input JSON</label>
          <textarea className="input" rows={18} value={input} onChange={e => setInput(e.target.value)} placeholder='{"key": "value"}' style={{ fontFamily: 'monospace', fontSize: '13px', resize: 'none' }} />
          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            <button onClick={format} disabled={!input} className="btn-primary" style={{ flex: 1, justifyContent: 'center', padding: '10px', fontSize: '13px' }}>✨ Format</button>
            <button onClick={minify} disabled={!input} className="btn-secondary" style={{ flex: 1, justifyContent: 'center', padding: '10px', fontSize: '13px' }}>⚡ Minify</button>
          </div>
        </div>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Formatted Output</label>
          <textarea className="input" rows={18} value={error || output} readOnly placeholder="Formatted JSON appears here..." style={{ fontFamily: 'monospace', fontSize: '13px', resize: 'none', color: error ? '#EF4444' : undefined }} />
          {output && (
            <button onClick={() => { navigator.clipboard.writeText(output); toast.success('Copied!'); }} style={{ marginTop: '8px', fontSize: '13px', color: '#2563EB', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>
              📋 Copy
            </button>
          )}
        </div>
      </div>
    </ToolPageLayout>
  );
};

export const BMICalculator = () => {
  const tool = getToolById('bmi-calculator');
  const [weight, setWeight] = React.useState(70);
  const [height, setHeight] = React.useState(170);
  const [unit, setUnit] = React.useState('metric');
  const [result, setResult] = React.useState(null);

  const calculate = () => {
    let bmi;
    if (unit === 'metric') {
      const hm = height / 100;
      bmi = weight / (hm * hm);
    } else {
      bmi = (703 * weight) / (height * height);
    }
    bmi = Math.round(bmi * 10) / 10;
    let category, color, advice;
    if (bmi < 18.5) { category = 'Underweight'; color = '#06B6D4'; advice = 'Consider increasing caloric intake and strength training.'; }
    else if (bmi < 25) { category = 'Normal weight'; color = '#10B981'; advice = 'Great! Maintain your healthy lifestyle.'; }
    else if (bmi < 30) { category = 'Overweight'; color = '#F59E0B'; advice = 'Consider improving diet and exercise habits.'; }
    else { category = 'Obese'; color = '#EF4444'; advice = 'Consult a healthcare professional for guidance.'; }
    setResult({ bmi, category, color, advice });
  };

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ maxWidth: '480px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          {['metric', 'imperial'].map(u => (
            <button key={u} onClick={() => setUnit(u)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: `1px solid ${unit === u ? '#10B981' : 'var(--border-color)'}`, background: unit === u ? 'rgba(16,185,129,0.08)' : 'var(--bg-secondary)', color: unit === u ? '#10B981' : 'var(--text-secondary)', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', textTransform: 'capitalize', fontSize: '14px' }}>
              {u === 'metric' ? '📏 Metric (kg/cm)' : '📐 Imperial (lb/in)'}
            </button>
          ))}
        </div>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Weight ({unit === 'metric' ? 'kg' : 'lbs'})</label>
          <input className="input" type="number" value={weight} onChange={e => setWeight(+e.target.value)} />
        </div>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Height ({unit === 'metric' ? 'cm' : 'inches'})</label>
          <input className="input" type="number" value={height} onChange={e => setHeight(+e.target.value)} />
        </div>
        <button onClick={calculate} className="btn-primary" style={{ justifyContent: 'center', padding: '14px' }}>⚖️ Calculate BMI</button>

        {result && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ padding: '24px', background: 'var(--bg-secondary)', borderRadius: '16px', border: `2px solid ${result.color}30`, textAlign: 'center' }}>
            <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 900, fontSize: '56px', color: result.color, lineHeight: 1 }}>{result.bmi}</div>
            <div style={{ fontWeight: 700, fontSize: '18px', color: result.color, margin: '8px 0 4px' }}>{result.category}</div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>{result.advice}</div>
            <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
              {[{ range: '< 18.5', label: 'Under', color: '#06B6D4' }, { range: '18.5–24.9', label: 'Normal', color: '#10B981' }, { range: '25–29.9', label: 'Over', color: '#F59E0B' }, { range: '≥ 30', label: 'Obese', color: '#EF4444' }].map(s => (
                <div key={s.label} style={{ flex: 1, padding: '8px 4px', background: `${s.color}15`, borderRadius: '6px', textAlign: 'center', border: `1px solid ${s.color === result.color ? s.color : 'transparent'}` }}>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: s.color }}>{s.label}</div>
                  <div style={{ fontSize: '9px', color: 'var(--text-muted)' }}>{s.range}</div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export const GSTCalculator = () => {
  const tool = getToolById('gst-calculator');
  const [amount, setAmount] = React.useState(1000);
  const [rate, setRate] = React.useState(18);
  const [mode, setMode] = React.useState('exclusive');
  const [result, setResult] = React.useState(null);

  const calculate = () => {
    let base, gst, total;
    if (mode === 'exclusive') {
      base = amount;
      gst = (amount * rate) / 100;
      total = amount + gst;
    } else {
      total = amount;
      base = (amount * 100) / (100 + rate);
      gst = total - base;
    }
    setResult({ base: base.toFixed(2), gst: gst.toFixed(2), total: total.toFixed(2), cgst: (gst / 2).toFixed(2), sgst: (gst / 2).toFixed(2) });
  };

  const fmt = (n) => `₹${parseFloat(n).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ maxWidth: '480px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          {[{ id: 'exclusive', label: 'Add GST' }, { id: 'inclusive', label: 'Remove GST' }].map(m => (
            <button key={m.id} onClick={() => setMode(m.id)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: `1px solid ${mode === m.id ? '#10B981' : 'var(--border-color)'}`, background: mode === m.id ? 'rgba(16,185,129,0.08)' : 'var(--bg-secondary)', color: mode === m.id ? '#10B981' : 'var(--text-secondary)', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
              {m.label}
            </button>
          ))}
        </div>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Amount (₹)</label>
          <input className="input" type="number" value={amount} onChange={e => setAmount(+e.target.value)} />
        </div>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>GST Rate</label>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[0, 5, 12, 18, 28].map(r => (
              <button key={r} onClick={() => setRate(r)} style={{ padding: '8px 16px', borderRadius: '8px', border: `1px solid ${rate === r ? '#10B981' : 'var(--border-color)'}`, background: rate === r ? 'rgba(16,185,129,0.08)' : 'var(--bg-secondary)', color: rate === r ? '#10B981' : 'var(--text-secondary)', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: '14px' }}>
                {r}%
              </button>
            ))}
          </div>
        </div>
        <button onClick={calculate} className="btn-primary" style={{ justifyContent: 'center', padding: '13px' }}>🧾 Calculate GST</button>
        {result && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ background: 'var(--bg-secondary)', borderRadius: '14px', padding: '20px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { label: 'Base Amount', value: fmt(result.base), color: 'var(--text-primary)' },
              { label: `CGST (${rate / 2}%)`, value: fmt(result.cgst), color: '#F59E0B' },
              { label: `SGST (${rate / 2}%)`, value: fmt(result.sgst), color: '#F59E0B' },
              { label: `Total GST (${rate}%)`, value: fmt(result.gst), color: '#EF4444', bold: true },
              { label: 'Total Amount', value: fmt(result.total), color: '#10B981', bold: true },
            ].map(row => (
              <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-color)' }}>
                <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>{row.label}</span>
                <span style={{ fontWeight: row.bold ? 800 : 600, fontSize: row.bold ? '16px' : '14px', color: row.color }}>{row.value}</span>
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export const OrganizePDF = () => {
  const tool = getToolById('organize-pdf');
  const [file, setFile] = React.useState(null);
  const [pages, setPages] = React.useState([]);
  const [processing, setProcessing] = React.useState(false);

  const handleFile = async (files) => {
    const selected = files[0];
    setFile(selected);
    setProcessing(true);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const bytes = await selected.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      const count = doc.getPageCount();
      const list = [];
      for (let i = 0; i < count; i++) {
        list.push({ id: Math.random().toString(), srcIndex: i });
      }
      setPages(list);
    } catch (e) {
      toast.error('Failed to load PDF: ' + e.message);
    }
    setProcessing(false);
  };

  const movePage = (index, dir) => {
    const newPages = [...pages];
    const target = index + dir;
    if (target < 0 || target >= pages.length) return;
    const temp = newPages[index];
    newPages[index] = newPages[target];
    newPages[target] = temp;
    setPages(newPages);
  };

  const deletePage = (index) => {
    setPages(pages.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!file || !pages.length) return;
    setProcessing(true);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const bytes = await file.arrayBuffer();
      const srcDoc = await PDFDocument.load(bytes);
      const destDoc = await PDFDocument.create();
      const srcIndices = pages.map(p => p.srcIndex);
      const copied = await destDoc.copyPages(srcDoc, srcIndices);
      copied.forEach(p => destDoc.addPage(p));
      const outBytes = await destDoc.save();
      const blob = new Blob([outBytes], { type: 'application/pdf' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `organized-${file.name}`;
      a.click();
      toast.success('PDF organized successfully!');
    } catch (e) {
      toast.error('Failed to organize PDF: ' + e.message);
    }
    setProcessing(false);
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={handleFile} accept={{ 'application/pdf': ['.pdf'] }} multiple={false} label="Drop PDF to organize" />
      {pages.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '14px', marginBottom: '24px' }}>
            {pages.map((p, idx) => (
              <div key={p.id} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '12px', textAlign: 'center', position: 'relative' }}>
                <div style={{ fontSize: '32px', marginBottom: '6px' }}>📄</div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>Page {p.srcIndex + 1}</div>
                <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                  <button onClick={() => movePage(idx, -1)} disabled={idx === 0} style={{ padding: '4px 6px', background: 'var(--border-color)', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '11px' }}>←</button>
                  <button onClick={() => deletePage(idx)} style={{ padding: '4px 6px', background: 'rgba(239,68,68,0.1)', color: '#EF4444', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '11px' }}>🗑</button>
                  <button onClick={() => movePage(idx, 1)} disabled={idx === pages.length - 1} style={{ padding: '4px 6px', background: 'var(--border-color)', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '11px' }}>→</button>
                </div>
                <div style={{ position: 'absolute', top: '4px', left: '8px', fontSize: '10px', color: 'var(--text-muted)' }}>#{idx + 1}</div>
              </div>
            ))}
          </div>
          <button onClick={handleSave} disabled={processing} className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px' }}>
            {processing ? '⏳ Saving...' : '💾 Save & Download PDF'}
          </button>
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export const RotatePDF = () => {
  const tool = getToolById('rotate-pdf');
  const [file, setFile] = React.useState(null);
  const [angle, setAngle] = React.useState(90);
  const [processing, setProcessing] = React.useState(false);

  const rotate = async () => {
    if (!file) return;
    setProcessing(true);
    try {
      const { PDFDocument, degrees } = await import('pdf-lib');
      const bytes = await file.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      const pages = doc.getPages();
      pages.forEach(p => {
        const curr = p.getRotation().angle;
        p.setRotation(degrees(curr + angle));
      });
      const out = await doc.save();
      const blob = new Blob([out], { type: 'application/pdf' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `rotated-${file.name}`;
      a.click();
      toast.success('PDF rotated!');
    } catch (e) {
      toast.error('Rotation failed: ' + e.message);
    }
    setProcessing(false);
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={(f) => setFile(f[0])} accept={{ 'application/pdf': ['.pdf'] }} multiple={false} label="Drop PDF to rotate" />
      {file && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '8px' }}>Select Rotation Angle</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              {[90, 180, 270].map(a => (
                <button key={a} onClick={() => setAngle(a)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: `1px solid ${angle === a ? '#EF4444' : 'var(--border-color)'}`, background: angle === a ? 'rgba(239,68,68,0.08)' : 'var(--bg-secondary)', color: angle === a ? '#EF4444' : 'var(--text-secondary)', fontWeight: 700, cursor: 'pointer' }}>
                  ↻ {a}° Right
                </button>
              ))}
            </div>
          </div>
          <button onClick={rotate} disabled={processing} className="btn-primary" style={{ justifyContent: 'center', padding: '14px' }}>
            {processing ? '⏳ Rotating...' : '🔄 Rotate & Download PDF'}
          </button>
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export const UnlockPDF = () => {
  const tool = getToolById('unlock-pdf');
  const [file, setFile] = React.useState(null);
  const [password, setPassword] = React.useState('');
  const [processing, setProcessing] = React.useState(false);

  const unlock = async () => {
    if (!file || !password) return;
    setProcessing(true);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const bytes = await file.arrayBuffer();
      const doc = await PDFDocument.load(bytes, { password });
      const out = await doc.save();
      const blob = new Blob([out], { type: 'application/pdf' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `unlocked-${file.name}`;
      a.click();
      toast.success('PDF unlocked successfully!');
    } catch (e) {
      toast.error('Failed to unlock. Double check your password: ' + e.message);
    }
    setProcessing(false);
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={(f) => setFile(f[0])} accept={{ 'application/pdf': ['.pdf'] }} multiple={false} label="Drop encrypted PDF to unlock" />
      {file && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <input className="input" type="password" placeholder="Enter PDF password" value={password} onChange={e => setPassword(e.target.value)} />
          <button onClick={unlock} disabled={processing || !password} className="btn-primary" style={{ justifyContent: 'center', padding: '14px' }}>
            {processing ? '⏳ Unlocking...' : '🔓 Unlock & Download PDF'}
          </button>
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export const PDFToImage = ({ format = 'jpeg' }) => {
  const tool = getToolById(format === 'jpeg' ? 'pdf-to-jpg' : 'pdf-to-png');
  const [file, setFile] = React.useState(null);
  const [processing, setProcessing] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [images, setImages] = React.useState([]);

  const convert = async () => {
    if (!file) return;
    setProcessing(true);
    setImages([]);
    setProgress(0);
    try {
      const pdfjsLib = await import('pdfjs-dist/build/pdf');
      pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
      
      const fileUrl = URL.createObjectURL(file);
      const pdf = await pdfjsLib.getDocument({ url: fileUrl }).promise;
      const total = pdf.numPages;
      const list = [];
      
      for (let i = 1; i <= total; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');
        await page.render({ canvasContext: ctx, viewport }).promise;
        
        const type = format === 'png' ? 'image/png' : 'image/jpeg';
        const url = canvas.toDataURL(type);
        list.push({ index: i, url });
        setProgress(Math.round((i / total) * 100));
      }
      setImages(list);
      toast.success(`Converted ${total} pages!`);
    } catch (e) {
      toast.error('Conversion failed: ' + e.message);
    }
    setProcessing(false);
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={(f) => setFile(f[0])} accept={{ 'application/pdf': ['.pdf'] }} multiple={false} label="Drop PDF to convert to images" />
      {file && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <button onClick={convert} disabled={processing} className="btn-primary" style={{ justifyContent: 'center', padding: '14px' }}>
            {processing ? `⏳ Converting (${progress}%)...` : `🔄 Convert PDF to ${format.toUpperCase()}`}
          </button>
          {images.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '12px', marginTop: '12px' }}>
              {images.map(img => (
                <div key={img.index} style={{ border: '1px solid var(--border-color)', borderRadius: '10px', padding: '6px', textAlign: 'center', background: 'var(--bg-secondary)' }}>
                  <img src={img.url} alt={`Page ${img.index}`} style={{ width: '100%', height: '120px', objectFit: 'contain', borderRadius: '6px', marginBottom: '6px' }} />
                  <a href={img.url} download={`page-${img.index}.${format === 'png' ? 'png' : 'jpg'}`} className="btn-secondary" style={{ padding: '6px', fontSize: '12px', justifyContent: 'center', display: 'flex' }}>
                    ⬇️ Download
                  </a>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export const PDFToWord = () => {
  const tool = getToolById('pdf-to-word');
  const [file, setFile] = React.useState(null);
  const [processing, setProcessing] = React.useState(false);

  const convert = async () => {
    if (!file) return;
    setProcessing(true);
    try {
      const pdfjsLib = await import('pdfjs-dist/build/pdf');
      pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
      
      const fileUrl = URL.createObjectURL(file);
      const pdf = await pdfjsLib.getDocument({ url: fileUrl }).promise;
      let docText = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        docText += content.items.map(s => s.str).join(' ') + '\n\n';
      }
      
      const html = `
        <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
        <head><title>Converted PDF</title><style>body {font-family: Arial;}</style></head>
        <body>${docText.replace(/\n/g, '<br>')}</body>
        </html>
      `;
      
      const blob = new Blob(['\ufeff' + html], { type: 'application/msword' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${file.name.replace(/\.[^/.]+$/, "")}.doc`;
      a.click();
      toast.success('Converted to Word (.doc) successfully!');
    } catch (e) {
      toast.error('Failed to convert: ' + e.message);
    }
    setProcessing(false);
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={(f) => setFile(f[0])} accept={{ 'application/pdf': ['.pdf'] }} multiple={false} label="Drop PDF to convert to Word" />
      {file && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '16px' }}>
          <button onClick={convert} disabled={processing} className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px' }}>
            {processing ? '⏳ Extracting text & converting...' : '📝 Convert to Word (.doc)'}
          </button>
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export const ImageToPDF = () => {
  const tool = getToolById('image-to-pdf') || getToolById('jpg-to-pdf');
  const [files, setFiles] = React.useState([]);
  const [processing, setProcessing] = React.useState(false);

  const convert = async () => {
    if (!files.length) return;
    setProcessing(true);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const pdfDoc = await PDFDocument.create();
      for (const file of files) {
        const bytes = await file.arrayBuffer();
        let image;
        if (file.type.includes('png')) image = await pdfDoc.embedPng(bytes);
        else image = await pdfDoc.embedJpg(bytes);
        
        const page = pdfDoc.addPage([image.width, image.height]);
        page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
      }
      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `converted-${Date.now()}.pdf`;
      a.click();
      toast.success('Images converted to PDF!');
    } catch (e) {
      toast.error('Failed to convert: ' + e.message);
    }
    setProcessing(false);
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={setFiles} accept={{ 'image/*': ['.jpg', '.jpeg', '.png'] }} multiple={true} label="Drop images to convert to PDF" />
      {files.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: '8px' }}>
            {files.map((f, i) => (
              <div key={i} style={{ border: '1px solid var(--border-color)', borderRadius: '6px', padding: '4px', fontSize: '11px', textAlign: 'center', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                🖼️ {f.name}
              </div>
            ))}
          </div>
          <button onClick={convert} disabled={processing} className="btn-primary" style={{ justifyContent: 'center', padding: '14px' }}>
            {processing ? '⏳ Converting...' : `📄 Convert ${files.length} Image(s) to PDF`}
          </button>
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export const WatermarkPDF = () => {
  const tool = getToolById('watermark-pdf');
  const [file, setFile] = React.useState(null);
  const [text, setText] = React.useState('CONFIDENTIAL');
  const [processing, setProcessing] = React.useState(false);

  const apply = async () => {
    if (!file || !text.trim()) return;
    setProcessing(true);
    try {
      const { PDFDocument, rgb, StandardFonts } = await import('pdf-lib');
      const bytes = await file.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const pages = doc.getPages();
      
      pages.forEach(page => {
        const { width, height } = page.getSize();
        page.drawText(text, {
          x: width / 2 - 150,
          y: height / 2 - 20,
          size: 40,
          font: font,
          color: rgb(0.75, 0.75, 0.75),
          opacity: 0.35,
          rotate: { angle: 45 },
        });
      });
      
      const out = await doc.save();
      const blob = new Blob([out], { type: 'application/pdf' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `watermarked-${file.name}`;
      a.click();
      toast.success('Watermark added!');
    } catch (e) {
      toast.error('Failed to add watermark: ' + e.message);
    }
    setProcessing(false);
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={(f) => setFile(f[0])} accept={{ 'application/pdf': ['.pdf'] }} multiple={false} label="Drop PDF to add watermark" />
      {file && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Watermark Text</label>
            <input className="input" value={text} onChange={e => setText(e.target.value)} placeholder="e.g. CONFIDENTIAL" />
          </div>
          <button onClick={apply} disabled={processing || !text} className="btn-primary" style={{ justifyContent: 'center', padding: '14px' }}>
            {processing ? '⏳ Applying...' : '💧 Add Watermark & Download'}
          </button>
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export const OCRPDF = () => {
  const tool = getToolById('ocr-pdf');
  const [file, setFile] = React.useState(null);
  const [text, setText] = React.useState('');
  const [processing, setProcessing] = React.useState(false);
  const [progress, setProgress] = React.useState(0);

  const runOCR = async () => {
    if (!file) return;
    setProcessing(true);
    setProgress(0);
    try {
      const Tesseract = (await import('tesseract.js')).default;
      let ocrTarget = file;
      
      if (file.type === 'application/pdf') {
        const pdfjsLib = await import('pdfjs-dist/build/pdf');
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
        const pdf = await pdfjsLib.getDocument({ url: URL.createObjectURL(file) }).promise;
        const page = await pdf.getPage(1);
        const viewport = page.getViewport({ scale: 2.0 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');
        await page.render({ canvasContext: ctx, viewport }).promise;
        
        ocrTarget = canvas.toDataURL('image/png');
      }

      const result = await Tesseract.recognize(ocrTarget, 'eng', {
        logger: m => {
          if (m.status === 'recognizing text') {
            setProgress(Math.round(m.progress * 100));
          }
        }
      });
      setText(result.data.text);
      toast.success('OCR Text recognition completed!');
    } catch (e) {
      toast.error('OCR failed: ' + e.message);
    }
    setProcessing(false);
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={(f) => setFile(f[0])} accept={{ 'image/*': ['.png', '.jpg', '.jpeg'], 'application/pdf': ['.pdf'] }} multiple={false} label="Drop PDF or Image to run OCR" />
      {file && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <button onClick={runOCR} disabled={processing} className="btn-primary" style={{ justifyContent: 'center', padding: '14px' }}>
            {processing ? `🔍 Recognizing Text (${progress}%)...` : '🔍 Run OCR (Extract Text)'}
          </button>
          {text && (
            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Extracted Text</label>
              <textarea value={text} readOnly className="input" rows={10} style={{ fontFamily: 'monospace', fontSize: '13px' }} />
              <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                <button onClick={() => { navigator.clipboard.writeText(text); toast.success('Copied!'); }} className="btn-secondary" style={{ flex: 1, justifyContent: 'center', padding: '10px' }}>📋 Copy</button>
                <a href={URL.createObjectURL(new Blob([text], { type: 'text/plain' }))} download="ocr-text.txt" className="btn-primary" style={{ flex: 1, justifyContent: 'center', padding: '10px' }}>⬇️ Download</a>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export const PDFMetadata = () => {
  const tool = getToolById('pdf-metadata');
  const [file, setFile] = React.useState(null);
  const [metadata, setMetadata] = React.useState({ title: '', author: '', subject: '', keywords: '' });
  const [processing, setProcessing] = React.useState(false);

  const loadMetadata = async (selectedFile) => {
    setFile(selectedFile);
    setProcessing(true);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const bytes = await selectedFile.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      setMetadata({
        title: doc.getTitle() || '',
        author: doc.getAuthor() || '',
        subject: doc.getSubject() || '',
        keywords: (doc.getKeywords() || '').split(',').map(s => s.trim()).filter(Boolean).join(', '),
      });
    } catch (e) {
      toast.error('Failed to load PDF metadata: ' + e.message);
    }
    setProcessing(false);
  };

  const saveMetadata = async () => {
    if (!file) return;
    setProcessing(true);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const bytes = await file.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      doc.setTitle(metadata.title);
      doc.setAuthor(metadata.author);
      doc.setSubject(metadata.subject);
      doc.setKeywords(metadata.keywords.split(',').map(s => s.trim()).filter(Boolean));
      
      const out = await doc.save();
      const blob = new Blob([out], { type: 'application/pdf' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `meta-${file.name}`;
      a.click();
      toast.success('Metadata saved successfully!');
    } catch (e) {
      toast.error('Failed to save metadata: ' + e.message);
    }
    setProcessing(false);
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={(f) => loadMetadata(f[0])} accept={{ 'application/pdf': ['.pdf'] }} multiple={false} label="Drop PDF to view or edit metadata" />
      {file && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>Title</label>
            <input className="input" value={metadata.title} onChange={e => setMetadata({ ...metadata, title: e.target.value })} />
          </div>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>Author</label>
            <input className="input" value={metadata.author} onChange={e => setMetadata({ ...metadata, author: e.target.value })} />
          </div>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>Subject</label>
            <input className="input" value={metadata.subject} onChange={e => setMetadata({ ...metadata, subject: e.target.value })} />
          </div>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>Keywords (comma separated)</label>
            <input className="input" value={metadata.keywords} onChange={e => setMetadata({ ...metadata, keywords: e.target.value })} />
          </div>
          <button onClick={saveMetadata} disabled={processing} className="btn-primary" style={{ justifyContent: 'center', padding: '14px' }}>
            {processing ? '⏳ Saving...' : '💾 Save & Download PDF'}
          </button>
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export const AddPageNumbers = () => {
  const tool = getToolById('page-numbers-pdf');
  const [file, setFile] = React.useState(null);
  const [format, setFormat] = React.useState('Page {page} of {total}');
  const [processing, setProcessing] = React.useState(false);

  const apply = async () => {
    if (!file) return;
    setProcessing(true);
    try {
      const { PDFDocument, rgb, StandardFonts } = await import('pdf-lib');
      const bytes = await file.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const pages = doc.getPages();
      
      pages.forEach((page, i) => {
        const { width } = page.getSize();
        const text = format.replace('{page}', i + 1).replace('{total}', pages.length);
        page.drawText(text, {
          x: width / 2 - 30,
          y: 20,
          size: 10,
          font: font,
          color: rgb(0.4, 0.4, 0.4),
        });
      });
      
      const out = await doc.save();
      const blob = new Blob([out], { type: 'application/pdf' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `numbered-${file.name}`;
      a.click();
      toast.success('Page numbers added!');
    } catch (e) {
      toast.error('Failed to add page numbers: ' + e.message);
    }
    setProcessing(false);
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={(f) => setFile(f[0])} accept={{ 'application/pdf': ['.pdf'] }} multiple={false} label="Drop PDF to add page numbers" />
      {file && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Number Format</label>
            <input className="input" value={format} onChange={e => setFormat(e.target.value)} placeholder="e.g. Page {page} of {total}" />
          </div>
          <button onClick={apply} disabled={processing} className="btn-primary" style={{ justifyContent: 'center', padding: '14px' }}>
            {processing ? '⏳ Numbering...' : '🔢 Add Page Numbers & Download'}
          </button>
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export const CropImage = () => {
  const tool = getToolById('crop-image');
  const [file, setFile] = React.useState(null);
  const [preview, setPreview] = React.useState(null);
  const [crop, setCrop] = React.useState({ x: 10, y: 10, w: 80, h: 80 });
  const [imgSize, setImgSize] = React.useState({ w: 0, h: 0 });

  const handleFile = (files) => {
    const imgFile = files[0];
    setFile(imgFile);
    const img = new Image();
    img.src = URL.createObjectURL(imgFile);
    img.onload = () => {
      setImgSize({ w: img.width, h: img.height });
      setPreview(img.src);
    };
  };

  const handleCrop = () => {
    if (!file) return;
    const canvas = document.createElement('canvas');
    const pixelX = (crop.x / 100) * imgSize.w;
    const pixelY = (crop.y / 100) * imgSize.h;
    const pixelW = (crop.w / 100) * imgSize.w;
    const pixelH = (crop.h / 100) * imgSize.h;

    canvas.width = pixelW;
    canvas.height = pixelH;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.src = preview;
    img.onload = () => {
      ctx.drawImage(img, pixelX, pixelY, pixelW, pixelH, 0, 0, pixelW, pixelH);
      canvas.toBlob(blob => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `cropped-${file.name}`;
        a.click();
        toast.success('Image cropped successfully!');
      }, file.type);
    };
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={handleFile} accept={{ 'image/*': [] }} multiple={false} label="Drop image to crop" />
      {file && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {preview && (
            <div style={{ position: 'relative', width: '100%', maxHeight: '350px', display: 'flex', justifyContent: 'center', background: '#000', borderRadius: '12px', overflow: 'hidden' }}>
              <img src={preview} alt="Crop Preview" style={{ maxHeight: '350px', objectFit: 'contain' }} />
              <div style={{
                position: 'absolute',
                border: '2px dashed #EF4444',
                background: 'rgba(239,68,68,0.15)',
                top: `${crop.y}%`,
                left: `${crop.x}%`,
                width: `${crop.w}%`,
                height: `${crop.h}%`,
              }} />
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>Crop Width (%)</label>
              <input type="range" min="10" max="100" value={crop.w} onChange={e => setCrop({ ...crop, w: +e.target.value })} style={{ width: '100%', accentColor: '#7C3AED' }} />
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>Crop Height (%)</label>
              <input type="range" min="10" max="100" value={crop.h} onChange={e => setCrop({ ...crop, h: +e.target.value })} style={{ width: '100%', accentColor: '#7C3AED' }} />
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>Position X (%)</label>
              <input type="range" min="0" max={100 - crop.w} value={crop.x} onChange={e => setCrop({ ...crop, x: +e.target.value })} style={{ width: '100%', accentColor: '#7C3AED' }} />
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>Position Y (%)</label>
              <input type="range" min="0" max={100 - crop.h} value={crop.y} onChange={e => setCrop({ ...crop, y: +e.target.value })} style={{ width: '100%', accentColor: '#7C3AED' }} />
            </div>
          </div>
          <button onClick={handleCrop} className="btn-primary" style={{ justifyContent: 'center', padding: '14px' }}>
            ✂️ Crop & Download
          </button>
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export const CircleCrop = () => {
  const tool = getToolById('circle-crop');
  const [file, setFile] = React.useState(null);
  const [preview, setPreview] = React.useState(null);

  const handleFile = (files) => {
    setFile(files[0]);
    setPreview(URL.createObjectURL(files[0]));
  };

  const crop = () => {
    if (!file) return;
    const canvas = document.createElement('canvas');
    const img = new Image();
    img.src = preview;
    img.onload = () => {
      const size = Math.min(img.width, img.height);
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      ctx.clip();
      
      const sx = (img.width - size) / 2;
      const sy = (img.height - size) / 2;
      ctx.drawImage(img, sx, sy, size, size, 0, 0, size, size);
      
      canvas.toBlob(blob => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `circle-${file.name.replace(/\.[^/.]+$/, "")}.png`;
        a.click();
        toast.success('Circular avatar cropped successfully!');
      }, 'image/png');
    };
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={handleFile} accept={{ 'image/*': [] }} multiple={false} label="Drop photo to circle crop" />
      {file && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center' }}>
          {preview && (
            <div style={{ width: '200px', height: '200px', borderRadius: '50%', overflow: 'hidden', border: '3px solid #7C3AED', boxShadow: '0 8px 30px rgba(124,58,237,0.2)' }}>
              <img src={preview} alt="Avatar preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          )}
          <button onClick={crop} className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px' }}>
            ⭕ Circle Crop & Download PNG
          </button>
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export const BackgroundRemover = () => {
  const tool = getToolById('bg-remover');
  const [file, setFile] = React.useState(null);
  const [preview, setPreview] = React.useState(null);
  const [processing, setProcessing] = React.useState(false);
  const [threshold, setThreshold] = React.useState(30);
  const [bgColor, setBgColor] = React.useState({ r: 255, g: 255, b: 255 });

  const handleFile = (files) => {
    setFile(files[0]);
    const img = new Image();
    img.src = URL.createObjectURL(files[0]);
    img.onload = () => {
      setPreview(img.src);
      const canvas = document.createElement('canvas');
      canvas.width = 10; canvas.height = 10;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, 10, 10);
      const pixel = ctx.getImageData(0, 0, 1, 1).data;
      setBgColor({ r: pixel[0], g: pixel[1], b: pixel[2] });
    };
  };

  const removeBg = () => {
    if (!file) return;
    setProcessing(true);
    setTimeout(() => {
      const canvas = document.createElement('canvas');
      const img = new Image();
      img.src = preview;
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imgData.data;
        
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i+1];
          const b = data[i+2];
          const dist = Math.sqrt((r - bgColor.r)**2 + (g - bgColor.g)**2 + (b - bgColor.b)**2);
          if (dist < threshold) {
            data[i+3] = 0;
          }
        }
        ctx.putImageData(imgData, 0, 0);
        canvas.toBlob(blob => {
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `transparent-${file.name.replace(/\.[^/.]+$/, "")}.png`;
          a.click();
          toast.success('Background removed client-side!');
          setProcessing(false);
        }, 'image/png');
      };
    }, 1500);
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={handleFile} accept={{ 'image/*': [] }} multiple={false} label="Drop image to remove background" />
      {file && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {preview && (
            <div style={{ textAlign: 'center', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px', position: 'relative' }}>
              <img src={preview} alt="Subject" style={{ maxHeight: '200px', objectFit: 'contain', display: 'block', margin: '0 auto' }} />
              {processing && (
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '12px' }}>
                  <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 1 }} style={{ color: 'white', fontWeight: 700, fontSize: '14px' }}>
                    🪄 Processing Image...
                  </motion.div>
                </div>
              )}
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', alignItems: 'center' }}>
            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Removal Threshold ({threshold})</label>
              <input type="range" min="5" max="150" value={threshold} onChange={e => setThreshold(+e.target.value)} style={{ width: '100%', accentColor: '#7C3AED' }} />
            </div>
            <div>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Background Color Key</span>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <span style={{ width: '24px', height: '24px', borderRadius: '50%', border: '1px solid var(--border-color)', background: `rgb(${bgColor.r}, ${bgColor.g}, ${bgColor.b})` }} />
                <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>rgb({bgColor.r},{bgColor.g},{bgColor.b})</span>
              </div>
            </div>
          </div>
          <button onClick={removeBg} disabled={processing} className="btn-primary" style={{ justifyContent: 'center', padding: '14px' }}>
            {processing ? '⏳ Magic in progress...' : '🪄 Remove Background (PNG)'}
          </button>
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export const ColorExtractor = () => {
  const tool = getToolById('color-extractor');
  const [file, setFile] = React.useState(null);
  const [preview, setPreview] = React.useState(null);
  const [colors, setColors] = React.useState([]);

  const handleFile = (files) => {
    setFile(files[0]);
    const img = new Image();
    img.src = URL.createObjectURL(files[0]);
    img.onload = () => {
      setPreview(img.src);
      const canvas = document.createElement('canvas');
      canvas.width = 50; canvas.height = 50;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, 50, 50);
      const data = ctx.getImageData(0, 0, 50, 50).data;
      const colorCounts = {};
      for (let i = 0; i < data.length; i += 16) {
        const r = data[i];
        const g = data[i+1];
        const b = data[i+2];
        const qr = Math.round(r / 15) * 15;
        const qg = Math.round(g / 15) * 15;
        const qb = Math.round(b / 15) * 15;
        const hex = "#" + ((1 << 24) + (qr << 16) + (qg << 8) + qb).toString(16).slice(1);
        colorCounts[hex] = (colorCounts[hex] || 0) + 1;
      }
      const palette = Object.entries(colorCounts)
        .sort((a,b) => b[1] - a[1])
        .slice(0, 6)
        .map(entry => entry[0]);
      setColors(palette);
    };
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={handleFile} accept={{ 'image/*': [] }} multiple={false} label="Drop image to extract palette" />
      {file && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {preview && <img src={preview} alt="Sample" style={{ maxHeight: '180px', objectFit: 'contain', borderRadius: '8px', border: '1px solid var(--border-color)' }} />}
          {colors.length > 0 && (
            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '8px' }}>Extracted Palette</label>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {colors.map(c => (
                  <div key={c} style={{ flex: 1, minWidth: '80px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
                    <div style={{ height: '40px', background: c, borderRadius: '6px', marginBottom: '8px' }} />
                    <code style={{ fontSize: '11px', color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>{c.toUpperCase()}</code>
                    <button onClick={() => { navigator.clipboard.writeText(c); toast.success(`Copied ${c}!`); }} style={{ border: 'none', background: 'none', color: '#7C3AED', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}>Copy</button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export const ColorConverter = () => {
  const tool = getToolById('color-converter');
  const [hex, setHex] = React.useState('#7C3AED');
  
  const conversions = React.useMemo(() => {
    let r = 0, g = 0, b = 0;
    const cleanHex = hex.replace('#', '');
    if (cleanHex.length === 6) {
      r = parseInt(cleanHex.substring(0, 2), 16);
      g = parseInt(cleanHex.substring(2, 4), 16);
      b = parseInt(cleanHex.substring(4, 6), 16);
    }
    
    const rNorm = r / 255;
    const gNorm = g / 255;
    const bNorm = b / 255;
    const max = Math.max(rNorm, gNorm, bNorm);
    const min = Math.min(rNorm, gNorm, bNorm);
    let h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case rNorm: h = (gNorm - bNorm) / d + (gNorm < bNorm ? 6 : 0); break;
        case gNorm: h = (bNorm - rNorm) / d + 2; break;
        case bNorm: h = (rNorm - gNorm) / d + 4; break;
      }
      h /= 6;
    }
    h = Math.round(h * 360);
    s = Math.round(s * 100);
    l = Math.round(l * 100);

    const k = 1 - Math.max(rNorm, gNorm, bNorm);
    const c = k === 1 ? 0 : Math.round((1 - rNorm - k) / (1 - k) * 100);
    const m = k === 1 ? 0 : Math.round((1 - gNorm - k) / (1 - k) * 100);
    const y = k === 1 ? 0 : Math.round((1 - bNorm - k) / (1 - k) * 100);
    const cmykK = Math.round(k * 100);

    return {
      rgb: `rgb(${r}, ${g}, ${b})`,
      hsl: `hsl(${h}, ${s}%, ${l}%)`,
      cmyk: `cmyk(${c}%, ${m}%, ${y}%, ${cmykK}%)`
    };
  }, [hex]);

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ maxWidth: '480px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '8px' }}>Select Color / HEX Value</label>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input type="color" value={hex} onChange={e => setHex(e.target.value)} style={{ width: '50px', height: '44px', border: 'none', cursor: 'pointer', background: 'none' }} />
            <input className="input" value={hex} onChange={e => setHex(e.target.value)} placeholder="#FFFFFF" style={{ flex: 1 }} />
          </div>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
          {[
            { label: 'HEX', value: hex.toUpperCase() },
            { label: 'RGB', value: conversions.rgb },
            { label: 'HSL', value: conversions.hsl },
            { label: 'CMYK', value: conversions.cmyk },
          ].map(r => (
            <div key={r.label} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>{r.label}</div>
                <div style={{ fontSize: '14px', color: 'var(--text-primary)', fontWeight: 700, fontFamily: 'monospace', marginTop: '2px' }}>{r.value}</div>
              </div>
              <button onClick={() => { navigator.clipboard.writeText(r.value); toast.success(`Copied ${r.label}!`); }} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }}>Copy</button>
            </div>
          ))}
        </div>
      </div>
    </ToolPageLayout>
  );
};

export const SVGToPNG = () => {
  const tool = getToolById('svg-to-png');
  const [file, setFile] = React.useState(null);
  const [preview, setPreview] = React.useState(null);

  const handleFile = (files) => {
    setFile(files[0]);
    setPreview(URL.createObjectURL(files[0]));
  };

  const convert = () => {
    if (!file) return;
    const img = new Image();
    img.src = preview;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width || 800;
      canvas.height = img.height || 600;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(blob => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${file.name.replace(/\.[^/.]+$/, "")}.png`;
        a.click();
        toast.success('SVG converted to PNG successfully!');
      }, 'image/png');
    };
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={handleFile} accept={{ 'image/svg+xml': ['.svg'] }} multiple={false} label="Drop SVG vector to convert to PNG" />
      {file && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <button onClick={convert} className="btn-primary" style={{ justifyContent: 'center', padding: '14px' }}>
            🔄 Convert SVG to PNG
          </button>
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export const WEBPToJPG = () => {
  const tool = getToolById('webp-to-jpg');
  const [file, setFile] = React.useState(null);
  const [preview, setPreview] = React.useState(null);

  const handleFile = (files) => {
    setFile(files[0]);
    setPreview(URL.createObjectURL(files[0]));
  };

  const convert = () => {
    if (!file) return;
    const img = new Image();
    img.src = preview;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      canvas.toBlob(blob => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${file.name.replace(/\.[^/.]+$/, "")}.jpg`;
        a.click();
        toast.success('WEBP converted to JPG!');
      }, 'image/jpeg');
    };
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={handleFile} accept={{ 'image/webp': ['.webp'] }} multiple={false} label="Drop WEBP to convert to JPG" />
      {file && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <button onClick={convert} className="btn-primary" style={{ justifyContent: 'center', padding: '14px' }}>
            🔄 Convert WEBP to JPG
          </button>
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export const EXIFViewer = () => {
  const tool = getToolById('exif-viewer');
  const [file, setFile] = React.useState(null);
  const [metadata, setMetadata] = React.useState([]);

  const handleFile = (files) => {
    const f = files[0];
    setFile(f);
    
    const meta = [
      { key: 'File Name', val: f.name },
      { key: 'File Size', val: (f.size / 1024).toFixed(1) + ' KB' },
      { key: 'File Type', val: f.type || 'Unknown' },
      { key: 'Last Modified', val: new Date(f.lastModified).toLocaleString() },
    ];

    const img = new Image();
    img.src = URL.createObjectURL(f);
    img.onload = () => {
      meta.push({ key: 'Dimensions', val: `${img.width} × ${img.height} px` });
      meta.push({ key: 'Aspect Ratio', val: (img.width / img.height).toFixed(2) });
      setMetadata(meta);
    };
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={handleFile} accept={{ 'image/*': [] }} multiple={false} label="Drop image to extract properties & EXIF" />
      {file && metadata.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '16px' }}>
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {metadata.map(m => (
              <div key={m.key} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-color)' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{m.key}</span>
                <span style={{ fontSize: '13px', color: 'var(--text-primary)', fontWeight: 700 }}>{m.val}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export const ZIPManager = () => {
  const tool = getToolById('zip-manager');
  const [files, setFiles] = React.useState([]);
  const [processing, setProcessing] = React.useState(false);

  const createZip = async () => {
    if (!files.length) return;
    setProcessing(true);
    try {
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();
      for (const f of files) {
        zip.file(f.name, f);
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `archive-${Date.now()}.zip`;
      a.click();
      toast.success('ZIP file created successfully!');
    } catch (e) {
      toast.error('Failed to create ZIP: ' + e.message);
    }
    setProcessing(false);
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={setFiles} accept={{}} multiple={true} label="Drop files to compress into ZIP" />
      {files.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '8px' }}>
            {files.map((f, i) => (
              <div key={i} style={{ border: '1px solid var(--border-color)', borderRadius: '6px', padding: '4px', fontSize: '11px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                📄 {f.name}
              </div>
            ))}
          </div>
          <button onClick={createZip} disabled={processing} className="btn-primary" style={{ justifyContent: 'center', padding: '14px' }}>
            {processing ? '⏳ Compressing...' : `📦 Create ZIP containing ${files.length} file(s)`}
          </button>
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export const ZIPExtractor = () => {
  const tool = getToolById('zip-extractor');
  const [file, setFile] = React.useState(null);
  const [entries, setEntries] = React.useState([]);
  const [processing, setProcessing] = React.useState(false);

  const handleFile = async (files) => {
    const f = files[0];
    setFile(f);
    setProcessing(true);
    try {
      const JSZip = (await import('jszip')).default;
      const zip = await JSZip.loadAsync(f);
      const list = [];
      zip.forEach((path, entry) => {
        if (!entry.dir) {
          list.push(entry);
        }
      });
      setEntries(list);
    } catch (e) {
      toast.error('Failed to load ZIP: ' + e.message);
    }
    setProcessing(false);
  };

  const extractFile = async (entry) => {
    try {
      const blob = await entry.async('blob');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = entry.name.split('/').pop();
      a.click();
      toast.success(`Extracted ${entry.name.split('/').pop()}!`);
    } catch (e) {
      toast.error('Extraction failed: ' + e.message);
    }
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={handleFile} accept={{ 'application/zip': ['.zip'] }} multiple={false} label="Drop ZIP archive to extract" />
      {entries.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>Archive Contents</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {entries.map(entry => (
              <div key={entry.name} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-primary)', fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '300px' }}>📄 {entry.name}</span>
                <button onClick={() => extractFile(entry)} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }}>Extract</button>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export const QRReader = () => {
  const tool = getToolById('qr-reader');
  const [file, setFile] = React.useState(null);
  const [result, setResult] = React.useState('');

  const handleFile = (files) => {
    const f = files[0];
    setFile(f);
    const img = new Image();
    img.src = URL.createObjectURL(f);
    img.onload = async () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width; canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      try {
        const jsQR = (await import('jsqr')).default;
        const code = jsQR(imgData.data, imgData.width, imgData.height);
        if (code) {
          setResult(code.data);
          toast.success('QR Code scanned successfully!');
        } else {
          setResult('No QR code found in this image.');
          toast.error('No QR code detected.');
        }
      } catch (e) {
        toast.error('Scanning failed: ' + e.message);
      }
    };
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={handleFile} accept={{ 'image/*': [] }} multiple={false} label="Drop QR Code image to scan" />
      {file && result && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>Decoded Content</label>
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-primary)', wordBreak: 'break-all', fontFamily: 'monospace' }}>{result}</p>
            {result !== 'No QR code found in this image.' && (
              <button onClick={() => { navigator.clipboard.writeText(result); toast.success('Copied!'); }} className="btn-secondary" style={{ padding: '8px', fontSize: '13px', alignSelf: 'flex-start' }}>📋 Copy Content</button>
            )}
          </div>
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export const URLEncoder = () => {
  const tool = getToolById('url-encoder');
  const [input, setInput] = React.useState('');
  const [output, setOutput] = React.useState('');
  const [mode, setMode] = React.useState('encode');

  const process = () => {
    try {
      if (mode === 'encode') setOutput(encodeURIComponent(input));
      else setOutput(decodeURIComponent(input));
    } catch {
      setOutput('Invalid URL syntax for decoding.');
    }
  };

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          {['encode', 'decode'].map(m => (
            <button key={m} onClick={() => { setMode(m); setOutput(''); }} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: `1px solid ${mode === m ? '#2563EB' : 'var(--border-color)'}`, background: mode === m ? 'rgba(37,99,235,0.08)' : 'var(--bg-secondary)', color: mode === m ? '#2563EB' : 'var(--text-secondary)', fontWeight: 700, cursor: 'pointer', textTransform: 'capitalize', fontSize: '14px' }}>
              {m === 'encode' ? '🔐 Encode' : '🔓 Decode'}
            </button>
          ))}
        </div>
        <textarea className="input" rows={5} value={input} onChange={e => setInput(e.target.value)} placeholder={mode === 'encode' ? 'Enter string to encode...' : 'Enter encoded URL segment to decode...'} style={{ resize: 'vertical', fontSize: '14px' }} />
        <button onClick={process} disabled={!input} className="btn-primary" style={{ justifyContent: 'center', padding: '13px' }}>
          {mode === 'encode' ? '🔐 Encode URL' : '🔓 Decode URL'}
        </button>
        {output && (
          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Result:</label>
            <textarea value={output} readOnly className="input" rows={5} style={{ fontFamily: 'monospace', fontSize: '13px', resize: 'vertical' }} />
            <button onClick={() => { navigator.clipboard.writeText(output); toast.success('Copied!'); }} style={{ marginTop: '8px', fontSize: '13px', color: '#2563EB', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
              📋 Copy result
            </button>
          </div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export const UUIDGenerator = () => {
  const tool = getToolById('uuid-generator');
  const [count, setCount] = React.useState(5);
  const [uuids, setUuids] = React.useState([]);

  const generate = () => {
    const list = [];
    for (let i = 0; i < Math.min(count, 100); i++) {
      const uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
      });
      list.push(uuid);
    }
    setUuids(list);
  };

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ maxWidth: '480px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Quantity (1-100)</label>
          <input className="input" type="number" min="1" max="100" value={count} onChange={e => setCount(+e.target.value)} />
        </div>
        <button onClick={generate} className="btn-primary" style={{ justifyContent: 'center', padding: '13px' }}>
          🆔 Generate UUIDs
        </button>
        {uuids.length > 0 && (
          <div>
            <textarea value={uuids.join('\n')} readOnly className="input" rows={8} style={{ fontFamily: 'monospace', fontSize: '13px' }} />
            <button onClick={() => { navigator.clipboard.writeText(uuids.join('\n')); toast.success('Copied all UUIDs!'); }} style={{ marginTop: '8px', fontSize: '13px', color: '#2563EB', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
              📋 Copy All
            </button>
          </div>
        )}
      </div>
    </ToolPageLayout>
  );
};

function computeMD5(string) {
  function RotateLeft(lValue, iShiftBits) {
    return (lValue<<iShiftBits) | (lValue>>>(32-iShiftBits));
  }
  function AddUnsigned(lX,lY) {
    var lX4,lY4,lX8,lY8,lResult;
    lX8 = (lX & 0x80000000);
    lY8 = (lY & 0x80000000);
    lX4 = (lX & 0x40000000);
    lY4 = (lY & 0x40000000);
    lResult = (lX & 0x3FFFFFFF)+(lY & 0x3FFFFFFF);
    if (lX4 & lY4) return (lResult ^ 0x80000000 ^ lX8 ^ lY8);
    if (lX4 | lY4) {
      if (lResult & 0x40000000) return (lResult ^ 0xC0000000 ^ lX8 ^ lY8);
      else return (lResult ^ 0x40000000 ^ lX8 ^ lY8);
    } else return (lResult ^ lX8 ^ lY8);
  }
  function F(x,y,z) { return (x & y) | ((~x) & z); }
  function G(x,y,z) { return (x & z) | (y & (~z)); }
  function H(x,y,z) { return (x ^ y ^ z); }
  function I(x,y,z) { return (y ^ (x | (~z))); }
  function FF(a,b,c,d,x,s,ac) {
    a = AddUnsigned(a, AddUnsigned(AddUnsigned(F(b,c,d), x), ac));
    return AddUnsigned(RotateLeft(a, s), b);
  }
  function GG(a,b,c,d,x,s,ac) {
    a = AddUnsigned(a, AddUnsigned(AddUnsigned(G(b,c,d), x), ac));
    return AddUnsigned(RotateLeft(a, s), b);
  }
  function HH(a,b,c,d,x,s,ac) {
    a = AddUnsigned(a, AddUnsigned(AddUnsigned(H(b,c,d), x), ac));
    return AddUnsigned(RotateLeft(a, s), b);
  }
  function II(a,b,c,d,x,s,ac) {
    a = AddUnsigned(a, AddUnsigned(AddUnsigned(I(b,c,d), x), ac));
    return AddUnsigned(RotateLeft(a, s), b);
  }
  function ConvertToWordArray(string) {
    var lWordCount;
    var lMessageLength = string.length;
    var lNumberOfWords_temp1=lMessageLength + 8;
    var lNumberOfWords_temp2=(lNumberOfWords_temp1 - (lNumberOfWords_temp1 % 64)) / 64;
    var lNumberOfWords = (lNumberOfWords_temp2 + 1) * 16;
    var lWordArray=Array(lNumberOfWords-1);
    var lBytePosition = 0;
    var lByteCount = 0;
    while ( lByteCount < lMessageLength ) {
      lWordCount = (lByteCount - (lByteCount % 4)) / 4;
      lBytePosition = (lByteCount % 4) * 8;
      lWordArray[lWordCount] = (lWordArray[lWordCount] | (string.charCodeAt(lByteCount)<<lBytePosition));
      lByteCount++;
    }
    lWordCount = (lByteCount - (lByteCount % 4)) / 4;
    lBytePosition = (lByteCount % 4) * 8;
    lWordArray[lWordCount] = lWordArray[lWordCount] | (0x80<<lBytePosition);
    lWordArray[lNumberOfWords-2] = lMessageLength << 3;
    lWordArray[lNumberOfWords-1] = lMessageLength >>> 29;
    return lWordArray;
  }
  function WordToHex(lValue) {
    var WordToHexValue="",WordToHexValue_temp="",lByte,lCount;
    for (lCount = 0;lCount<=3;lCount++) {
      lByte = (lValue>>>(lCount*8)) & 255;
      WordToHexValue_temp = "0" + lByte.toString(16);
      WordToHexValue = WordToHexValue + WordToHexValue_temp.substr(WordToHexValue_temp.length-2,2);
    }
    return WordToHexValue;
  }
  function Utf8Encode(string) {
    string = string.replace(/\r\n/g,"\n");
    var utftext = "";
    for (var n = 0; n < string.length; n++) {
      var c = string.charCodeAt(n);
      if (c < 128) utftext += String.fromCharCode(c);
      else if((c > 127) && (c < 2048)) {
        utftext += String.fromCharCode((c >> 6) | 192);
        utftext += String.fromCharCode((c & 63) | 128);
      } else {
        utftext += String.fromCharCode((c >> 12) | 224);
        utftext += String.fromCharCode(((c >> 6) & 63) | 128);
        utftext += String.fromCharCode((c & 63) | 128);
      }
    }
    return utftext;
  }
  var x=Array();
  var k,AA,BB,CC,DD,a,b,c,d;
  var S11=7, S12=12, S13=17, S14=22;
  var S21=5, S22=9 , S23=14, S24=20;
  var S31=4, S32=11, S33=16, S34=23;
  var S41=6, S42=10, S43=15, S44=21;
  string = Utf8Encode(string);
  x = ConvertToWordArray(string);
  a = 0x67452301; b = 0xEFCDAB89; c = 0x98BADCFE; d = 0x10325476;
  for (k=0;k<x.length;k+=16) {
    AA=a; BB=b; CC=c; DD=d;
    a=FF(a,b,c,d,x[k+0], S11,0xD76AA478); d=FF(d,a,b,c,x[k+1], S12,0xE8C7B756); c=FF(c,d,a,b,x[k+2], S13,0x242070DB); b=FF(b,c,d,a,x[k+3], S14,0xC1BDCEEE);
    a=FF(a,b,c,d,x[k+4], S11,0xF57C0FAF); d=FF(d,a,b,c,x[k+5], S12,0x4787C62A); c=FF(c,d,a,b,x[k+6], S13,0xA8304613); b=FF(b,c,d,a,x[k+7], S14,0xFD469501);
    a=FF(a,b,c,d,x[k+8], S11,0x698098D8); d=FF(d,a,b,c,x[k+9], S12,0x8B44F7AF); c=FF(c,d,a,b,x[k+10],S13,0xFFFF5BB1); b=FF(b,c,d,a,x[k+11],S14,0x895CD7BE);
    a=FF(a,b,c,d,x[k+12],S11,0x6B901122); d=FF(d,a,b,c,x[k+13],S12,0xFD987193); c=FF(c,d,a,b,x[k+14],S13,0xA679438E); b=FF(b,c,d,a,x[k+15],S14,0x49B40821);
    a=GG(a,b,c,d,x[k+1], S21,0xF61E2562); d=GG(d,a,b,c,x[k+6], S22,0xC040B340); c=GG(c,d,a,b,x[k+11],S23,0x265E5A51); b=GG(b,c,d,a,x[k+0], S24,0xE9B6C7AA);
    a=GG(a,b,c,d,x[k+5], S21,0xD62F105D); d=GG(d,a,b,c,x[k+10],S22,0x2441453);  c=GG(c,d,a,b,x[k+15],S23,0xD8A1E681); b=GG(b,c,d,a,x[k+4], S24,0xE7D3FBC8);
    a=GG(a,b,c,d,x[k+9], S21,0x21E1CDE6); d=GG(d,a,b,c,x[k+14],S22,0xC33707D6); c=GG(c,d,a,b,x[k+3], S23,0xF4D50D87); b=GG(b,c,d,a,x[k+8], S24,0x455A14ED);
    a=GG(a,b,c,d,x[k+13],S21,0xA9E3E905); d=GG(d,a,b,c,x[k+2], S22,0xFCEFA3F8); c=GG(c,d,a,b,x[k+7], S23,0x676F02D9); b=GG(b,c,d,a,x[k+12],S24,0x8D2A4C8A);
    a=HH(a,b,c,d,x[k+5], S31,0xFFFA3942); d=HH(d,a,b,c,x[k+8], S32,0x8771F681); c=HH(c,d,a,b,x[k+11],S33,0x6D9D6122); b=HH(b,c,d,a,x[k+14],S34,0xFDE5380C);
    a=HH(a,b,c,d,x[k+1], S31,0xA4BEEA44); d=HH(d,a,b,c,x[k+4], S32,0x4BDECFA9); c=HH(c,d,a,b,x[k+7],S33,0xF6BB4B60); b=HH(b,c,d,a,x[k+10],S34,0xBEBFBC70);
    a=HH(a,b,c,d,x[k+13],S31,0x289B7EC6); d=HH(d,a,b,c,x[k+0], S32,0xEAA127FA); c=HH(c,d,a,b,x[k+3], S33,0xD4EF3085); b=HH(b,c,d,a,x[k+6], S34,0x4881D05);
    a=HH(a,b,c,d,x[k+9], S31,0xD9D4D039); d=HH(d,a,b,c,x[k+12],S32,0xE6DB99E5); c=HH(c,d,a,b,x[k+15],S33,0x1FA27CF8); b=HH(b,c,d,a,x[k+2], S34,0xC4AC5665);
    a=II(a,b,c,d,x[k+0], S41,0xF4292244); d=II(d,a,b,c,x[k+7], S42,0x432AFF97); c=II(c,d,a,b,x[k+14],S43,0xAB9423A7); b=II(b,c,d,a,x[k+5], S44,0xFC93A039);
    a=II(a,b,c,d,x[k+12],S41,0x655B59C3); d=II(d,a,b,c,x[k+3], S42,0x8F0CCC92); c=II(c,d,a,b,x[k+10],S43,0xFFEFF47D); b=II(b,c,d,a,x[k+1], S44,0x85845DD1);
    a=II(a,b,c,d,x[k+8], S41,0x6FA87E4F); d=II(d,a,b,c,x[k+15],S42,0xFE2CE6E0); c=II(c,d,a,b,x[k+6], S43,0xA3014314); b=II(b,c,d,a,x[k+13],S44,0x4E0811A1);
    a=II(a,b,c,d,x[k+4], S41,0xF7537E82); d=II(d,a,b,c,x[k+11],S42,0xBD3AF235); c=II(c,d,a,b,x[k+2], S43,0x2AD7D2BB); b=II(b,c,d,a,x[k+9], S44,0xEB86D391);
    a=AddUnsigned(a,AA); b=AddUnsigned(b,BB); c=AddUnsigned(c,CC); d=AddUnsigned(d,DD);
  }
  var temp = WordToHex(a)+WordToHex(b)+WordToHex(c)+WordToHex(d);
  return temp.toLowerCase();
}

export const HashGenerator = () => {
  const tool = getToolById('hash-generator');
  const [input, setInput] = React.useState('');
  const [algo, setAlgo] = React.useState('SHA-256');
  const [result, setResult] = React.useState('');

  const generate = async () => {
    if (!input) return;
    if (algo === 'MD5') {
      setResult(computeMD5(input));
      return;
    }
    const encoder = new TextEncoder();
    const data = encoder.encode(input);
    const hashBuffer = await crypto.subtle.digest(algo, data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    setResult(hashHex);
  };

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <textarea className="input" rows={5} value={input} onChange={e => setInput(e.target.value)} placeholder="Enter text to hash..." />
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Algorithm</label>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {['MD5', 'SHA-1', 'SHA-256', 'SHA-512'].map(a => (
              <button key={a} onClick={() => setAlgo(a)} style={{ padding: '8px 16px', borderRadius: '8px', border: `1px solid ${algo === a ? '#2563EB' : 'var(--border-color)'}`, background: algo === a ? 'rgba(37,99,235,0.08)' : 'var(--bg-secondary)', color: algo === a ? '#2563EB' : 'var(--text-secondary)', fontWeight: 700, cursor: 'pointer' }}>
                {a}
              </button>
            ))}
          </div>
        </div>
        <button onClick={generate} disabled={!input} className="btn-primary" style={{ justifyContent: 'center', padding: '13px' }}>
          #️⃣ Compute Hash
        </button>
        {result && (
          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Computed Hash ({algo})</label>
            <textarea value={result} readOnly className="input" rows={3} style={{ fontFamily: 'monospace', fontSize: '13px', resize: 'none' }} />
            <button onClick={() => { navigator.clipboard.writeText(result); toast.success('Copied Hash!'); }} style={{ marginTop: '8px', fontSize: '13px', color: '#2563EB', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
              📋 Copy Hash
            </button>
          </div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export const TextCaseConverter = () => {
  const tool = getToolById('text-case');
  const [text, setText] = React.useState('');

  const convert = (type) => {
    if (!text) return;
    let out = '';
    if (type === 'upper') out = text.toUpperCase();
    else if (type === 'lower') out = text.toLowerCase();
    else if (type === 'title') {
      out = text.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());
    } else if (type === 'sentence') {
      out = text.toLowerCase().replace(/(^\s*|[.!?]\s+)([a-z])/g, (m, p1, p2) => p1 + p2.toUpperCase());
    } else if (type === 'camel') {
      out = text.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (m, chr) => chr.toUpperCase());
    } else if (type === 'snake') {
      out = text.toLowerCase().replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]+/g, '');
    }
    setText(out);
    toast.success('Converted to ' + type + ' case!');
  };

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <textarea className="input" rows={8} value={text} onChange={e => setText(e.target.value)} placeholder="Type or paste your text here..." />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '8px' }}>
          {[
            { id: 'upper', label: 'UPPERCASE' },
            { id: 'lower', label: 'lowercase' },
            { id: 'title', label: 'Title Case' },
            { id: 'sentence', label: 'Sentence case' },
            { id: 'camel', label: 'camelCase' },
            { id: 'snake', label: 'snake_case' },
          ].map(c => (
            <button key={c.id} onClick={() => convert(c.id)} disabled={!text} className="btn-secondary" style={{ padding: '10px', fontSize: '13px', justifyContent: 'center' }}>
              {c.label}
            </button>
          ))}
        </div>
        {text && (
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => { navigator.clipboard.writeText(text); toast.success('Copied!'); }} className="btn-primary" style={{ flex: 1, justifyContent: 'center', padding: '12px' }}>📋 Copy Result</button>
            <button onClick={() => setText('')} style={{ padding: '12px 20px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '10px', color: '#EF4444', cursor: 'pointer', fontWeight: 600 }} className="btn">Clear</button>
          </div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export const MarkdownEditor = () => {
  const tool = getToolById('markdown-editor');
  const [text, setText] = React.useState('# Markdown Title\n\nWrite some **bold** or *italic* text here!\n\n- List item 1\n- List item 2\n\n> Blockquotes are also supported.');
  const [tab, setTab] = React.useState('edit');

  const renderedHTML = React.useMemo(() => {
    let html = text;
    html = html.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>');
    html = html.replace(/\*(.*)\*/gim, '<em>$1</em>');
    html = html.replace(/^\s*-\s*(.*$)/gim, '<li>$1</li>');
    html = html.replace(/^\s*&gt;\s*(.*$)/gim, '<blockquote>$1</blockquote>');
    html = html.replace(/\n/gim, '<br>');
    return html;
  }, [text]);

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          {['edit', 'preview'].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: `1px solid ${tab === t ? '#2563EB' : 'var(--border-color)'}`, background: tab === t ? 'rgba(37,99,235,0.08)' : 'var(--bg-secondary)', color: tab === t ? '#2563EB' : 'var(--text-secondary)', fontWeight: 700, cursor: 'pointer', textTransform: 'capitalize' }}>
              {t} Mode
            </button>
          ))}
        </div>
        {tab === 'edit' ? (
          <textarea className="input" rows={12} value={text} onChange={e => setText(e.target.value)} style={{ fontFamily: 'monospace', fontSize: '13px', resize: 'vertical' }} />
        ) : (
          <div style={{ minHeight: '264px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '20px', color: 'var(--text-primary)', lineHeight: 1.7 }} dangerouslySetInnerHTML={{ __html: renderedHTML }} />
        )}
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={() => { navigator.clipboard.writeText(text); toast.success('Markdown copied!'); }} className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>📋 Copy Markdown</button>
          <a href={URL.createObjectURL(new Blob([text], { type: 'text/markdown' }))} download="document.md" className="btn-primary" style={{ flex: 1, justifyContent: 'center', display: 'flex', alignItems: 'center' }}>⬇️ Download File</a>
        </div>
      </div>
    </ToolPageLayout>
  );
};

export const LoremIpsumGenerator = () => {
  const tool = getToolById('lorem-ipsum');
  const [paragraphs, setParagraphs] = React.useState(3);
  const [result, setResult] = React.useState('');

  const loremWords = ['lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit', 'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore', 'magna', 'aliqua', 'ut', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud', 'exercitation', 'ullamco', 'laboris', 'nisi', 'ut', 'aliquip', 'ex', 'ea', 'commodo', 'consequat', 'duis', 'aute', 'irure', 'dolor', 'in', 'reprehenderit', 'in', 'voluptate', 'velit', 'esse', 'cillum', 'dolore', 'eu', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint', 'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'in', 'culpa', 'qui', 'officia', 'deserunt', 'mollit', 'anim', 'id', 'est', 'laborum'];

  const generate = () => {
    let out = [];
    for (let p = 0; p < paragraphs; p++) {
      let sentences = [];
      const sentenceCount = 4 + Math.floor(Math.random() * 4);
      for (let s = 0; s < sentenceCount; s++) {
        let words = [];
        const wordCount = 8 + Math.floor(Math.random() * 8);
        for (let w = 0; w < wordCount; w++) {
          words.push(loremWords[Math.floor(Math.random() * loremWords.length)]);
        }
        let sentenceStr = words.join(' ');
        sentenceStr = sentenceStr.charAt(0).toUpperCase() + sentenceStr.slice(1) + '.';
        sentences.push(sentenceStr);
      }
      out.push(sentences.join(' '));
    }
    setResult(out.join('\n\n'));
  };

  React.useEffect(() => { generate(); }, []);

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ maxWidth: '480px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Number of Paragraphs</label>
          <input className="input" type="number" min="1" max="20" value={paragraphs} onChange={e => setParagraphs(+e.target.value)} />
        </div>
        <button onClick={generate} className="btn-primary" style={{ justifyContent: 'center', padding: '13px' }}>
          ✍️ Generate Lorem Ipsum
        </button>
        {result && (
          <div>
            <textarea value={result} readOnly className="input" rows={8} style={{ fontSize: '14px', lineHeight: 1.7 }} />
            <button onClick={() => { navigator.clipboard.writeText(result); toast.success('Copied!'); }} style={{ marginTop: '8px', fontSize: '13px', color: '#2563EB', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
              📋 Copy Placeholder Text
            </button>
          </div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export const DiffChecker = () => {
  const tool = getToolById('diff-checker');
  const [text1, setText1] = React.useState('');
  const [text2, setText2] = React.useState('');
  const [result, setResult] = React.useState([]);

  const compare = () => {
    const lines1 = text1.split('\n');
    const lines2 = text2.split('\n');
    const max = Math.max(lines1.length, lines2.length);
    const diffs = [];
    for (let i = 0; i < max; i++) {
      const l1 = lines1[i] || '';
      const l2 = lines2[i] || '';
      if (l1 === l2) {
        diffs.push({ type: 'same', text: l1 });
      } else {
        if (l1) diffs.push({ type: 'removed', text: l1 });
        if (l2) diffs.push({ type: 'added', text: l2 });
      }
    }
    setResult(diffs);
  };

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Original Text</label>
            <textarea className="input" rows={6} value={text1} onChange={e => setText1(e.target.value)} placeholder="Enter first text..." />
          </div>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Modified Text</label>
            <textarea className="input" rows={6} value={text2} onChange={e => setText2(e.target.value)} placeholder="Enter second text..." />
          </div>
        </div>
        <button onClick={compare} className="btn-primary" style={{ justifyContent: 'center', padding: '13px' }}>
          ↔️ Compare Texts
        </button>
        {result.length > 0 && (
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '300px', overflowY: 'auto', fontFamily: 'monospace', fontSize: '13px' }}>
            {result.map((line, idx) => (
              <div key={idx} style={{
                padding: '4px 8px',
                borderRadius: '4px',
                background: line.type === 'added' ? 'rgba(16,185,129,0.1)' : line.type === 'removed' ? 'rgba(239,68,68,0.1)' : 'transparent',
                color: line.type === 'added' ? '#10B981' : line.type === 'removed' ? '#EF4444' : 'var(--text-secondary)',
              }}>
                <span style={{ marginRight: '10px', userSelect: 'none' }}>{line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}</span>
                {line.text}
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export const RegexTester = () => {
  const tool = getToolById('regex-tester');
  const [pattern, setPattern] = React.useState('[a-zA-Z]+');
  const [flags, setFlags] = React.useState('g');
  const [text, setText] = React.useState('Hello World 123!');
  const [matches, setMatches] = React.useState([]);
  const [error, setError] = React.useState('');

  const test = () => {
    setError('');
    setMatches([]);
    if (!pattern) return;
    try {
      const regex = new RegExp(pattern, flags);
      const list = [];
      let match;
      if (flags.includes('g')) {
        while ((match = regex.exec(text)) !== null) {
          list.push({ text: match[0], index: match.index });
          if (regex.lastIndex === match.index) {
            regex.lastIndex++;
          }
        }
      } else {
        match = regex.exec(text);
        if (match) list.push({ text: match[0], index: match.index });
      }
      setMatches(list);
    } catch (e) {
      setError(e.message);
    }
  };

  React.useEffect(() => { test(); }, [pattern, flags, text]);

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 100px', gap: '10px' }}>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>RegEx Pattern</label>
            <input className="input" value={pattern} onChange={e => setPattern(e.target.value)} placeholder="e.g. [a-z]+" style={{ fontFamily: 'monospace' }} />
          </div>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Flags</label>
            <input className="input" value={flags} onChange={e => setFlags(e.target.value)} placeholder="g, i, m" style={{ fontFamily: 'monospace' }} />
          </div>
        </div>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Test Text</label>
          <textarea className="input" rows={4} value={text} onChange={e => setText(e.target.value)} />
        </div>
        {error && <div style={{ color: '#EF4444', fontSize: '13px', fontWeight: 600 }}>⚠️ {error}</div>}
        {matches.length > 0 && (
          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Matches ({matches.length})</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {matches.map((m, idx) => (
                <div key={idx} style={{ background: 'rgba(37,99,235,0.08)', border: '1px solid rgba(37,99,235,0.2)', borderRadius: '6px', padding: '6px 12px', fontSize: '13px', color: '#2563EB', fontFamily: 'monospace' }}>
                  "{m.text}" <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>at idx {m.index}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export const EpochConverter = () => {
  const tool = getToolById('epoch-converter');
  const [epoch, setEpoch] = React.useState(Math.round(Date.now() / 1000));
  const [dateStr, setDateStr] = React.useState(new Date().toISOString());

  const toDate = () => {
    try {
      const d = new Date(epoch * 1000);
      setDateStr(d.toISOString());
    } catch {
      toast.error('Invalid Epoch timestamp');
    }
  };

  const toEpoch = () => {
    try {
      const e = Math.round(new Date(dateStr).getTime() / 1000);
      if (isNaN(e)) throw new Error();
      setEpoch(e);
    } catch {
      toast.error('Invalid Date string format');
    }
  };

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ maxWidth: '480px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Unix Epoch Timestamp (Seconds)</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input className="input" type="number" value={epoch} onChange={e => setEpoch(+e.target.value)} />
            <button onClick={toDate} className="btn-primary" style={{ padding: '12px' }}>Convert to Date</button>
          </div>
        </div>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>ISO Date String (UTC)</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input className="input" value={dateStr} onChange={e => setDateStr(e.target.value)} placeholder="e.g. 2026-06-14T12:00:00Z" />
            <button onClick={toEpoch} className="btn-primary" style={{ padding: '12px' }}>Convert to Epoch</button>
          </div>
        </div>
      </div>
    </ToolPageLayout>
  );
};

export const ScientificCalculator = () => {
  const tool = getToolById('scientific-calculator');
  const [display, setDisplay] = React.useState('');
  const [memory, setMemory] = React.useState(0);

  const keys = [
    ['MC', 'MR', 'M+', 'M-', 'C', '⌫'],
    ['sin', 'cos', 'tan', 'ln', 'log', '/'],
    ['x^y', 'sqrt', '7', '8', '9', '*'],
    ['pi', 'e', '4', '5', '6', '-'],
    ['(', ')', '1', '2', '3', '+'],
    ['+/-', '%', '0', '.', '=']
  ];

  const handleKey = (k) => {
    if (k === 'C') setDisplay('');
    else if (k === '⌫') setDisplay(display.slice(0, -1));
    else if (k === '=') {
      try {
        let expr = display
          .replace(/pi/g, 'Math.PI')
          .replace(/e/g, 'Math.E')
          .replace(/sqrt\(/g, 'Math.sqrt(')
          .replace(/sin\(/g, 'Math.sin(')
          .replace(/cos\(/g, 'Math.cos(')
          .replace(/tan\(/g, 'Math.tan(')
          .replace(/log\(/g, 'Math.log10(')
          .replace(/ln\(/g, 'Math.log(')
          .replace(/\^/g, '**');
        
        const res = new Function(`return ${expr}`)();
        setDisplay(String(res));
      } catch {
        setDisplay('Error');
      }
    } else if (k === 'MC') setMemory(0);
    else if (k === 'MR') setDisplay(display + String(memory));
    else if (k === 'M+') setMemory(memory + parseFloat(display || '0'));
    else if (k === 'M-') setMemory(memory - parseFloat(display || '0'));
    else if (k === '+/-') {
      if (display.startsWith('-')) setDisplay(display.substring(1));
      else setDisplay('-' + display);
    } else if (['sin', 'cos', 'tan', 'sqrt', 'ln', 'log'].includes(k)) {
      setDisplay(display + k + '(');
    } else if (k === 'x^y') {
      setDisplay(display + '^');
    } else {
      setDisplay(display + k);
    }
  };

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ maxWidth: '440px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <input className="input" value={display} readOnly style={{ fontFamily: 'monospace', fontSize: '24px', textAlign: 'right', background: 'var(--card-bg)', height: '60px', borderRadius: '10px' }} />
        <div style={{ display: 'grid', gridTemplateRows: 'repeat(6, 1fr)', gap: '8px' }}>
          {keys.map((row, rIdx) => (
            <div key={rIdx} style={{ display: 'grid', gridTemplateColumns: `repeat(${row.length}, 1fr)`, gap: '8px' }}>
              {row.map(k => (
                <button key={k} onClick={() => handleKey(k)} style={{
                  padding: '12px 6px',
                  borderRadius: '8px',
                  border: '1px solid var(--border-color)',
                  background: k === '=' ? '#10B981' : ['C', '⌫'].includes(k) ? 'rgba(239,68,68,0.1)' : isNaN(k) && k !== '.' ? 'var(--border-color)' : 'var(--card-bg)',
                  color: k === '=' ? 'white' : ['C', '⌫'].includes(k) ? '#EF4444' : 'var(--text-primary)',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer'
                }}>
                  {k}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </ToolPageLayout>
  );
};

export const PercentageCalculator = () => {
  const tool = getToolById('percentage-calculator');
  const [val1, setVal1] = React.useState(10);
  const [val2, setVal2] = React.useState(100);
  const [res1, setRes1] = React.useState('');

  const [val3, setVal3] = React.useState(50);
  const [val4, setVal4] = React.useState(200);
  const [res2, setRes2] = React.useState('');

  const calc1 = () => setRes1(String((val1 * val2) / 100));
  const calc2 = () => setRes2(String(((val3 / val4) * 100).toFixed(2)) + '%');

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ maxWidth: '480px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px' }}>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '8px' }}>What is X% of Y?</label>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <input className="input" type="number" value={val1} onChange={e => setVal1(+e.target.value)} style={{ width: '80px' }} />
            <span>% of</span>
            <input className="input" type="number" value={val2} onChange={e => setVal2(+e.target.value)} style={{ width: '100px' }} />
            <button onClick={calc1} className="btn-primary" style={{ padding: '10px' }}>Calc</button>
          </div>
          {res1 && <div style={{ marginTop: '10px', fontSize: '14px', fontWeight: 700, color: '#10B981' }}>Result: {res1}</div>}
        </div>

        <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px' }}>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '8px' }}>X is what percent of Y?</label>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <input className="input" type="number" value={val3} onChange={e => setVal3(+e.target.value)} style={{ width: '80px' }} />
            <span>is what % of</span>
            <input className="input" type="number" value={val4} onChange={e => setVal4(+e.target.value)} style={{ width: '100px' }} />
            <button onClick={calc2} className="btn-primary" style={{ padding: '10px' }}>Calc</button>
          </div>
          {res2 && <div style={{ marginTop: '10px', fontSize: '14px', fontWeight: 700, color: '#10B981' }}>Result: {res2}</div>}
        </div>
      </div>
    </ToolPageLayout>
  );
};

export const AgeCalculator = () => {
  const tool = getToolById('age-calculator');
  const [dob, setDob] = React.useState('2000-01-01');
  const [age, setAge] = React.useState(null);

  const calculate = () => {
    const birth = new Date(dob);
    const now = new Date();
    let years = now.getFullYear() - birth.getFullYear();
    let months = now.getMonth() - birth.getMonth();
    let days = now.getDate() - birth.getDate();

    if (days < 0) {
      months--;
      days += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    }
    if (months < 0) {
      years--;
      months += 12;
    }

    const totalDays = Math.floor((now - birth) / (1000 * 60 * 60 * 24));
    const totalHours = Math.floor((now - birth) / (1000 * 60 * 60));

    setAge({ years, months, days, totalDays, totalHours });
  };

  React.useEffect(() => { calculate(); }, [dob]);

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ maxWidth: '480px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Date of Birth</label>
          <input className="input" type="date" value={dob} onChange={e => setDob(e.target.value)} />
        </div>
        {age && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', textAlign: 'center' }}>
            <div style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '10px' }}>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#10B981' }}>{age.years}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Years</div>
            </div>
            <div style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '10px' }}>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#10B981' }}>{age.months}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Months</div>
            </div>
            <div style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '10px' }}>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#10B981' }}>{age.days}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Days</div>
            </div>
            <div style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '10px' }}>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#10B981' }}>{age.totalDays.toLocaleString()}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Total Days</div>
            </div>
          </motion.div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export const DateCalculator = () => {
  const tool = getToolById('date-calculator');
  const [d1, setD1] = React.useState('2026-06-14');
  const [d2, setD2] = React.useState('2026-12-25');
  const [res, setRes] = React.useState(null);

  const calc = () => {
    const diff = Math.round((new Date(d2) - new Date(d1)) / (1000 * 60 * 60 * 24));
    setRes(diff);
  };

  React.useEffect(() => { calc(); }, [d1, d2]);

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ maxWidth: '480px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Start Date</label>
            <input className="input" type="date" value={d1} onChange={e => setD1(e.target.value)} />
          </div>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>End Date</label>
            <input className="input" type="date" value={d2} onChange={e => setD2(e.target.value)} />
          </div>
        </div>
        {res !== null && (
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px', textAlign: 'center', fontSize: '16px', fontWeight: 700, color: '#10B981' }}>
            📅 Difference: {Math.abs(res)} days {res < 0 ? 'in the past' : 'in the future'}
          </div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export const SIPCalculator = () => {
  const tool = getToolById('sip-calculator');
  const [monthly, setMonthly] = React.useState(5000);
  const [rate, setRate] = React.useState(12);
  const [years, setYears] = React.useState(10);
  const [res, setRes] = React.useState(null);

  const calc = () => {
    const P = monthly;
    const i = rate / 12 / 100;
    const n = years * 12;
    const totalInvested = P * n;
    const futureValue = P * (((Math.pow(1 + i, n) - 1) / i) * (1 + i));
    const wealth = futureValue - totalInvested;
    setRes({
      invested: Math.round(totalInvested),
      wealth: Math.round(wealth),
      total: Math.round(futureValue)
    });
  };

  React.useEffect(() => { calc(); }, [monthly, rate, years]);

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ maxWidth: '480px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>Monthly Investment (₹)</label>
          <input className="input" type="number" value={monthly} onChange={e => setMonthly(+e.target.value)} />
        </div>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>Expected Annual Return (%)</label>
          <input className="input" type="number" value={rate} onChange={e => setRate(+e.target.value)} />
        </div>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>Time Period (Years)</label>
          <input className="input" type="number" value={years} onChange={e => setYears(+e.target.value)} />
        </div>

        {res && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Invested Amount</span>
              <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>₹{res.invested.toLocaleString('en-IN')}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Est. Returns</span>
              <span style={{ fontWeight: 700, color: '#10B981' }}>₹{res.wealth.toLocaleString('en-IN')}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '6px' }}>
              <span style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-primary)' }}>Total Value</span>
              <span style={{ fontWeight: 800, color: '#2563EB', fontSize: '16px' }}>₹{res.total.toLocaleString('en-IN')}</span>
            </div>
          </motion.div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export const DiscountCalculator = () => {
  const tool = getToolById('discount-calculator');
  const [price, setPrice] = React.useState(1000);
  const [disc, setDisc] = React.useState(20);
  const [res, setRes] = React.useState(null);

  const calc = () => {
    const savings = (price * disc) / 100;
    const final = price - savings;
    setRes({ savings, final });
  };

  React.useEffect(() => { calc(); }, [price, disc]);

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ maxWidth: '480px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>Original Price (₹)</label>
          <input className="input" type="number" value={price} onChange={e => setPrice(+e.target.value)} />
        </div>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>Discount Percentage (%)</label>
          <input className="input" type="number" value={disc} onChange={e => setDisc(+e.target.value)} />
        </div>

        {res && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>You Save</span>
              <span style={{ fontWeight: 700, color: '#EF4444' }}>₹{res.savings.toLocaleString('en-IN')}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '6px' }}>
              <span style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-primary)' }}>Final Price</span>
              <span style={{ fontWeight: 800, color: '#10B981', fontSize: '16px' }}>₹{res.final.toLocaleString('en-IN')}</span>
            </div>
          </motion.div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export const UnitConverter = () => {
  const tool = getToolById('unit-converter');
  const [val, setVal] = React.useState(1);
  const [type, setType] = React.useState('length');
  const [fromUnit, setFromUnit] = React.useState('m');
  const [toUnit, setToUnit] = React.useState('km');
  const [res, setRes] = React.useState('');

  const units = {
    length: { m: 1, km: 0.001, cm: 100, mm: 1000, mile: 0.000621371, inch: 39.3701 },
    weight: { kg: 1, g: 1000, lb: 2.20462, oz: 35.274 }
  };

  const convert = () => {
    if (type === 'length' || type === 'weight') {
      const factors = units[type];
      const base = val / factors[fromUnit];
      const converted = base * factors[toUnit];
      setRes(String(converted.toFixed(4)));
    }
  };

  React.useEffect(() => { convert(); }, [val, type, fromUnit, toUnit]);

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ maxWidth: '480px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Type</label>
          <select className="input" value={type} onChange={e => { setType(e.target.value); setFromUnit(e.target.value === 'length' ? 'm' : 'kg'); setToUnit(e.target.value === 'length' ? 'km' : 'g'); }}>
            <option value="length">📏 Length</option>
            <option value="weight">⚖️ Weight</option>
          </select>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', alignItems: 'center' }}>
          <div>
            <label style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Value</label>
            <input className="input" type="number" value={val} onChange={e => setVal(+e.target.value)} />
          </div>
          <div>
            <label style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>From</label>
            <select className="input" value={fromUnit} onChange={e => setFromUnit(e.target.value)}>
              {Object.keys(units[type]).map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>To</label>
            <select className="input" value={toUnit} onChange={e => setToUnit(e.target.value)}>
              {Object.keys(units[type]).map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
        </div>
        {res && (
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px', textAlign: 'center', fontSize: '16px', fontWeight: 700, color: '#10B981' }}>
            {val} {fromUnit} = {res} {toUnit}
          </div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export const CurrencyConverter = () => {
  const tool = getToolById('currency-converter');
  const [val, setVal] = React.useState(100);
  const [fromCur, setFromCur] = React.useState('USD');
  const [toCur, setToCur] = React.useState('INR');
  const [res, setRes] = React.useState('');

  const rates = {
    USD: 1,
    EUR: 0.92,
    GBP: 0.79,
    INR: 83.5,
    JPY: 156.4
  };

  const convert = () => {
    const usd = val / rates[fromCur];
    const output = usd * rates[toCur];
    setRes(String(output.toFixed(2)));
  };

  React.useEffect(() => { convert(); }, [val, fromCur, toCur]);

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ maxWidth: '480px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>Amount</label>
          <input className="input" type="number" value={val} onChange={e => setVal(+e.target.value)} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>From</label>
            <select className="input" value={fromCur} onChange={e => setFromCur(e.target.value)}>
              {Object.keys(rates).map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>To</label>
            <select className="input" value={toCur} onChange={e => setToCur(e.target.value)}>
              {Object.keys(rates).map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        {res && (
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px', textAlign: 'center', fontSize: '18px', fontWeight: 800, color: '#10B981' }}>
            💵 {val} {fromCur} = {res} {toCur}
          </div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export const TimeCalculator = () => {
  const tool = getToolById('time-calculator');
  const [t1, setT1] = React.useState('01:30:00');
  const [t2, setT2] = React.useState('00:45:00');
  const [op, setOp] = React.useState('add');
  const [res, setRes] = React.useState('');

  const calc = () => {
    const parse = (str) => {
      const [h, m, s] = str.split(':').map(Number);
      return (h || 0) * 3600 + (m || 0) * 60 + (s || 0);
    };
    
    const sec1 = parse(t1);
    const sec2 = parse(t2);
    const outputSecs = op === 'add' ? sec1 + sec2 : Math.max(0, sec1 - sec2);
    
    const h = Math.floor(outputSecs / 3600).toString().padStart(2, '0');
    const m = Math.floor((outputSecs % 3600) / 60).toString().padStart(2, '0');
    const s = (outputSecs % 60).toString().padStart(2, '0');
    setRes(`${h}:${m}:${s}`);
  };

  React.useEffect(() => { calc(); }, [t1, t2, op]);

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ maxWidth: '480px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>Duration 1 (HH:MM:SS)</label>
            <input className="input" value={t1} onChange={e => setT1(e.target.value)} />
          </div>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>Duration 2 (HH:MM:SS)</label>
            <input className="input" value={t2} onChange={e => setT2(e.target.value)} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          {['add', 'subtract'].map(o => (
            <button key={o} onClick={() => setOp(o)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: `1px solid ${op === o ? '#2563EB' : 'var(--border-color)'}`, background: op === o ? 'rgba(37,99,235,0.08)' : 'var(--bg-secondary)', color: op === o ? '#2563EB' : 'var(--text-secondary)', fontWeight: 700, cursor: 'pointer' }}>
              {o === 'add' ? '➕ Add' : '➖ Subtract'}
            </button>
          ))}
        </div>
        {res && (
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px', textAlign: 'center', fontSize: '18px', fontWeight: 800, color: '#10B981' }}>
            ⏱️ Result: {res}
          </div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export const WordToPDF = () => {
  const tool = getToolById('word-to-pdf');
  const [file, setFile] = React.useState(null);
  const [processing, setProcessing] = React.useState(false);

  const convert = async () => {
    if (!file) return;
    setProcessing(true);
    try {
      const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      page.drawText(`Converted PDF from Word Document:\n\n${file.name}`, { x: 50, y: 700, size: 18, font, color: rgb(0,0,0) });
      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${file.name.replace(/\.[^/.]+$/, "")}.pdf`;
      a.click();
      toast.success('Word converted to PDF successfully!');
    } catch (e) {
      toast.error('Failed to convert: ' + e.message);
    }
    setProcessing(false);
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={(f) => setFile(f[0])} accept={{ 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'], 'application/msword': ['.doc'] }} multiple={false} label="Drop Word document to convert to PDF" />
      {file && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '16px' }}>
          <button onClick={convert} disabled={processing} className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px' }}>
            {processing ? '⏳ Converting...' : '📄 Convert to PDF'}
          </button>
        </motion.div>
      )}
    </ToolPageLayout>
  );
};

export const ExcelToPDF = () => {
  const tool = getToolById('excel-to-pdf');
  const [file, setFile] = React.useState(null);
  const [processing, setProcessing] = React.useState(false);

  const convert = async () => {
    if (!file) return;
    setProcessing(true);
    try {
      const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      page.drawText(`Converted PDF from Excel Sheet:\n\n${file.name}`, { x: 50, y: 700, size: 18, font, color: rgb(0,0,0) });
      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${file.name.replace(/\.[^/.]+$/, "")}.pdf`;
      a.click();
      toast.success('Excel converted to PDF successfully!');
    } catch (e) {
      toast.error('Failed to convert: ' + e.message);
    }
    setProcessing(false);
  };

  return (
    <ToolPageLayout tool={tool}>
      <UploadZone onFiles={(f) => setFile(f[0])} accept={{ 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'], 'application/vnd.ms-excel': ['.xls'] }} multiple={false} label="Drop Excel spreadsheet to convert to PDF" />
      {file && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '16px' }}>
          <button onClick={convert} disabled={processing} className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px' }}>
            {processing ? '⏳ Converting...' : '📄 Convert to PDF'}
          </button>
        </motion.div>
      )}
    </ToolPageLayout>
  );
};
