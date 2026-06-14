import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import ToolPageLayout from '../../../components/tools/ToolPageLayout';

const tool = {
  id: 'simple-calculator', name: 'Simple Calculator', icon: '🧮', category: 'calculator', color: '#10B981',
  description: 'Standard calculator with basic arithmetic operations, history, and keyboard support.',
};

const SimpleCalculator = () => {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [history, setHistory] = useState([]);
  const [newNumber, setNewNumber] = useState(true);

  useEffect(() => {
    const handler = (e) => {
      const key = e.key;
      if (/[0-9]/.test(key)) handleNumber(key);
      else if (['+', '-', '*', '/'].includes(key)) handleOperator(key);
      else if (key === 'Enter' || key === '=') handleEquals();
      else if (key === 'Backspace') handleBackspace();
      else if (key === 'Escape') handleClear();
      else if (key === '.') handleDecimal();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  });

  const handleNumber = (n) => {
    if (newNumber) { setDisplay(n); setNewNumber(false); }
    else setDisplay(prev => prev === '0' ? n : prev + n);
  };

  const handleOperator = (op) => {
    setExpression(display + ' ' + op + ' ');
    setNewNumber(true);
  };

  const handleEquals = () => {
    try {
      const expr = expression + display;
      const result = Function('"use strict"; return (' + expr + ')')();
      const rounded = Math.round(result * 1e10) / 1e10;
      setHistory(prev => [{ expr, result: rounded }, ...prev.slice(0, 9)]);
      setDisplay(String(rounded));
      setExpression('');
      setNewNumber(true);
    } catch {
      setDisplay('Error');
      setNewNumber(true);
    }
  };

  const handleClear = () => { setDisplay('0'); setExpression(''); setNewNumber(true); };
  const handleBackspace = () => {
    if (newNumber) return;
    setDisplay(prev => prev.length > 1 ? prev.slice(0, -1) : '0');
  };
  const handleDecimal = () => {
    if (!display.includes('.')) { setDisplay(prev => prev + '.'); setNewNumber(false); }
  };
  const handleSign = () => setDisplay(prev => String(parseFloat(prev) * -1));
  const handlePercent = () => setDisplay(prev => String(parseFloat(prev) / 100));

  const buttons = [
    { label: 'AC', action: handleClear, cls: 'op', wide: false },
    { label: '+/-', action: handleSign, cls: 'op' },
    { label: '%', action: handlePercent, cls: 'op' },
    { label: '÷', action: () => handleOperator('/'), cls: 'op' },
    { label: '7', action: () => handleNumber('7') },
    { label: '8', action: () => handleNumber('8') },
    { label: '9', action: () => handleNumber('9') },
    { label: '×', action: () => handleOperator('*'), cls: 'op' },
    { label: '4', action: () => handleNumber('4') },
    { label: '5', action: () => handleNumber('5') },
    { label: '6', action: () => handleNumber('6') },
    { label: '−', action: () => handleOperator('-'), cls: 'op' },
    { label: '1', action: () => handleNumber('1') },
    { label: '2', action: () => handleNumber('2') },
    { label: '3', action: () => handleNumber('3') },
    { label: '+', action: () => handleOperator('+'), cls: 'op' },
    { label: '0', action: () => handleNumber('0'), wide: true },
    { label: '.', action: handleDecimal },
    { label: '=', action: handleEquals, cls: 'eq' },
  ];

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '32px', alignItems: 'start' }}>
        {/* Calculator */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{ width: '300px', background: 'var(--card-bg)', borderRadius: '24px', padding: '20px', border: '1px solid var(--border-color)', boxShadow: '0 8px 40px rgba(0,0,0,0.1)' }}
        >
          {/* Display */}
          <div className="calc-display" style={{ marginBottom: '12px' }}>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', minHeight: '20px' }}>{expression}</div>
            <div style={{ fontSize: '36px', fontWeight: 300, overflow: 'hidden', textOverflow: 'ellipsis' }}>{display}</div>
          </div>

          {/* Buttons */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
            {buttons.map((btn, i) => (
              <motion.button
                key={i}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={btn.action}
                className={`calc-btn ${btn.cls || ''}`}
                style={{ gridColumn: btn.wide ? 'span 2' : 'span 1' }}
              >
                {btn.label}
              </motion.button>
            ))}
          </div>

          <p style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center', marginTop: '12px', marginBottom: 0 }}>
            ⌨ Keyboard supported
          </p>
        </motion.div>

        {/* History */}
        <div>
          <h3 style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text-primary)', margin: '0 0 12px' }}>Calculation History</h3>
          {history.length === 0 ? (
            <div style={{ padding: '32px', textAlign: 'center', background: 'var(--bg-secondary)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>📊</div>
              <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: 0 }}>Your calculations will appear here</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {history.map((h, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  onClick={() => { setDisplay(String(h.result)); setNewNumber(true); }}
                  style={{ padding: '12px 16px', background: 'var(--bg-secondary)', borderRadius: '10px', border: '1px solid var(--border-color)', cursor: 'pointer' }}
                  whileHover={{ borderColor: '#10B981' }}
                >
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{h.expr}</div>
                  <div style={{ fontWeight: 700, fontSize: '18px', color: 'var(--text-primary)' }}>= {h.result}</div>
                </motion.div>
              ))}
              <button onClick={() => setHistory([])} style={{ fontSize: '12px', color: '#EF4444', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', marginTop: '4px' }}>
                Clear history
              </button>
            </div>
          )}
        </div>
      </div>
    </ToolPageLayout>
  );
};

export default SimpleCalculator;
