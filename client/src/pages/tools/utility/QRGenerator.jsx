import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import QRCode from 'qrcode';
import ToolPageLayout from '../../../components/tools/ToolPageLayout';

const tool = {
  id: 'qr-generator', name: 'QR Generator', icon: '📱', category: 'utility', color: '#2563EB',
  description: 'Create QR codes for URLs, text, contacts, WiFi, and more. Customize colors and size.',
};

const QRGenerator = () => {
  const [text, setText] = useState('https://toolnova.ai');
  const [fgColor, setFgColor] = useState('#0F172A');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [size, setSize] = useState(300);
  const [errorLevel, setErrorLevel] = useState('M');
  const [qrUrl, setQrUrl] = useState('');
  const [activeTab, setActiveTab] = useState('url');

  const tabs = [
    { id: 'url', label: '🔗 URL', placeholder: 'https://your-website.com' },
    { id: 'text', label: '📝 Text', placeholder: 'Enter any text...' },
    { id: 'email', label: '📧 Email', placeholder: 'email@example.com' },
    { id: 'phone', label: '📞 Phone', placeholder: '+1234567890' },
    { id: 'wifi', label: '📶 WiFi', placeholder: 'NetworkName' },
  ];

  const generateQR = async () => {
    if (!text.trim()) { toast.error('Please enter content for the QR code'); return; }
    try {
      let content = text;
      if (activeTab === 'email') content = `mailto:${text}`;
      if (activeTab === 'phone') content = `tel:${text}`;

      const url = await QRCode.toDataURL(content, {
        width: size, margin: 2,
        color: { dark: fgColor, light: bgColor },
        errorCorrectionLevel: errorLevel,
      });
      setQrUrl(url);
    } catch (err) {
      toast.error('Failed to generate QR code');
    }
  };

  useEffect(() => { generateQR(); }, [text, fgColor, bgColor, size, errorLevel]);

  const download = (format = 'png') => {
    if (!qrUrl) return;
    const a = document.createElement('a');
    a.href = qrUrl;
    a.download = `qr-toolnova.${format}`;
    a.click();
    toast.success('QR code downloaded!');
  };

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '32px', alignItems: 'start' }}>
        {/* Controls */}
        <div>
          {/* Tabs */}
          <div style={{ display: 'flex', gap: '6px', marginBottom: '20px', flexWrap: 'wrap' }}>
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => { setActiveTab(tab.id); setText(''); }}
                style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid var(--border-color)', cursor: 'pointer', fontFamily: 'inherit', fontSize: '13px', fontWeight: 600, transition: 'all 0.2s', background: activeTab === tab.id ? 'linear-gradient(135deg, #2563EB, #7C3AED)' : 'var(--bg-secondary)', color: activeTab === tab.id ? 'white' : 'var(--text-secondary)' }}>
                {tab.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>
                {activeTab === 'url' ? 'Website URL' : activeTab === 'wifi' ? 'Network Name' : 'Content'}
              </label>
              <textarea
                className="input"
                rows={activeTab === 'text' ? 4 : 2}
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder={tabs.find(t => t.id === activeTab)?.placeholder}
                style={{ resize: 'vertical', fontFamily: 'inherit' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Foreground Color</label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input type="color" value={fgColor} onChange={e => setFgColor(e.target.value)} style={{ width: '40px', height: '40px', borderRadius: '8px', border: '1px solid var(--border-color)', cursor: 'pointer' }} />
                  <input className="input" value={fgColor} onChange={e => setFgColor(e.target.value)} style={{ flex: 1, fontFamily: 'monospace', fontSize: '13px' }} />
                </div>
              </div>
              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Background Color</label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input type="color" value={bgColor} onChange={e => setBgColor(e.target.value)} style={{ width: '40px', height: '40px', borderRadius: '8px', border: '1px solid var(--border-color)', cursor: 'pointer' }} />
                  <input className="input" value={bgColor} onChange={e => setBgColor(e.target.value)} style={{ flex: 1, fontFamily: 'monospace', fontSize: '13px' }} />
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Size: {size}px</label>
                <input type="range" min="100" max="600" step="50" value={size} onChange={e => setSize(+e.target.value)} style={{ width: '100%', accentColor: '#2563EB' }} />
              </div>
              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Error Correction</label>
                <select value={errorLevel} onChange={e => setErrorLevel(e.target.value)} className="input" style={{ padding: '8px 12px' }}>
                  <option value="L">Low (7%)</option>
                  <option value="M">Medium (15%)</option>
                  <option value="Q">Quartile (25%)</option>
                  <option value="H">High (30%)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* QR Preview */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', minWidth: '220px' }}>
          <div className="qr-preview" style={{ width: '220px', height: '220px' }}>
            {qrUrl ? (
              <motion.img key={qrUrl} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} src={qrUrl} alt="QR Code" style={{ maxWidth: '180px', maxHeight: '180px' }} />
            ) : (
              <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>QR preview</div>
            )}
          </div>
          {qrUrl && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
              <button onClick={() => download('png')} className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '11px' }}>
                ⬇️ Download PNG
              </button>
              <button onClick={() => download('svg')} className="btn-secondary" style={{ width: '100%', justifyContent: 'center', padding: '11px' }}>
                ⬇️ Download SVG
              </button>
            </div>
          )}
        </div>
      </div>
    </ToolPageLayout>
  );
};

export default QRGenerator;
