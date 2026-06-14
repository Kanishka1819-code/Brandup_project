import React, { useState } from 'react';
import { motion } from 'framer-motion';
import ToolPageLayout from '../../../components/tools/ToolPageLayout';
import { toast } from 'react-hot-toast';

const tool = {
  id: 'emi-calculator', name: 'EMI Calculator', icon: '💳', category: 'calculator', color: '#10B981',
  description: 'Calculate monthly EMI for loans with full amortization schedule and interactive charts.',
};

const EMICalculator = () => {
  const [principal, setPrincipal] = useState(500000);
  const [rate, setRate] = useState(8.5);
  const [tenure, setTenure] = useState(60);
  const [result, setResult] = useState(null);

  const formatCurrency = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

  const calculate = () => {
    const r = rate / 12 / 100;
    const n = tenure;
    const emi = principal * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
    const totalPayment = emi * n;
    const totalInterest = totalPayment - principal;

    // Amortization schedule (first 12 months)
    const schedule = [];
    let balance = principal;
    for (let i = 1; i <= Math.min(n, 12); i++) {
      const interest = balance * r;
      const principalPaid = emi - interest;
      balance -= principalPaid;
      schedule.push({ month: i, emi: Math.round(emi), principal: Math.round(principalPaid), interest: Math.round(interest), balance: Math.max(0, Math.round(balance)) });
    }

    setResult({ emi: Math.round(emi), totalPayment: Math.round(totalPayment), totalInterest: Math.round(totalInterest), schedule });
    toast.success('EMI calculated! 📊');
  };

  const inputFields = [
    { label: 'Loan Amount (₹)', value: principal, setValue: setPrincipal, min: 10000, max: 10000000, step: 10000, format: (v) => `₹${Number(v).toLocaleString('en-IN')}` },
    { label: 'Interest Rate (% p.a.)', value: rate, setValue: setRate, min: 1, max: 36, step: 0.1, format: (v) => `${v}%` },
    { label: 'Loan Tenure (months)', value: tenure, setValue: setTenure, min: 6, max: 360, step: 6, format: (v) => `${v} months (${(v / 12).toFixed(1)} yrs)` },
  ];

  return (
    <ToolPageLayout tool={tool}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Inputs */}
        <div style={{ background: 'var(--bg-secondary)', borderRadius: '16px', padding: '24px', border: '1px solid var(--border-color)' }}>
          <h3 style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text-primary)', margin: '0 0 20px' }}>Loan Details</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {inputFields.map((f) => (
              <div key={f.label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>{f.label}</label>
                  <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>{f.format(f.value)}</span>
                </div>
                <input type="range" min={f.min} max={f.max} step={f.step} value={f.value} onChange={e => f.setValue(+e.target.value)} style={{ width: '100%', accentColor: '#10B981' }} />
                <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                  <input type="number" value={f.value} onChange={e => f.setValue(+e.target.value)} className="input" style={{ width: '140px', padding: '8px 12px', fontSize: '13px' }} />
                </div>
              </div>
            ))}
          </div>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={calculate} className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '15px', marginTop: '20px' }}>
            💳 Calculate EMI
          </motion.button>
        </div>

        {/* Results */}
        {result && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            {/* Summary cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
              {[
                { label: 'Monthly EMI', value: formatCurrency(result.emi), color: '#10B981', icon: '💳' },
                { label: 'Total Interest', value: formatCurrency(result.totalInterest), color: '#EF4444', icon: '💰' },
                { label: 'Total Payment', value: formatCurrency(result.totalPayment), color: '#2563EB', icon: '🏦' },
              ].map(stat => (
                <div key={stat.label} style={{ background: 'var(--card-bg)', borderRadius: '12px', padding: '20px', border: '1px solid var(--border-color)', textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', marginBottom: '8px' }}>{stat.icon}</div>
                  <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: '18px', color: stat.color }}>{stat.value}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px', fontWeight: 500 }}>{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Pie chart visual */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '32px', marginBottom: '24px', padding: '24px', background: 'var(--bg-secondary)', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
              <div style={{ position: 'relative', width: '120px', height: '120px', flexShrink: 0 }}>
                <svg viewBox="0 0 36 36" style={{ transform: 'rotate(-90deg)', width: '120px', height: '120px' }}>
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="var(--bg-tertiary)" strokeWidth="3.8" />
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="#10B981" strokeWidth="3.8"
                    strokeDasharray={`${principal / result.totalPayment * 100} ${100 - principal / result.totalPayment * 100}`}
                    strokeDashoffset="0" />
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="#EF4444" strokeWidth="3.8"
                    strokeDasharray={`${result.totalInterest / result.totalPayment * 100} ${100 - result.totalInterest / result.totalPayment * 100}`}
                    strokeDashoffset={`${-principal / result.totalPayment * 100}`} />
                </svg>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#10B981' }} />
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>Principal: {formatCurrency(principal)}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{Math.round(principal / result.totalPayment * 100)}% of total</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#EF4444' }} />
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>Interest: {formatCurrency(result.totalInterest)}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{Math.round(result.totalInterest / result.totalPayment * 100)}% of total</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Amortization schedule */}
            <div>
              <h4 style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)', margin: '0 0 12px' }}>Amortization Schedule (First 12 months)</h4>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Month</th><th>EMI</th><th>Principal</th><th>Interest</th><th>Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.schedule.map(row => (
                      <tr key={row.month}>
                        <td style={{ fontWeight: 600 }}>{row.month}</td>
                        <td>{formatCurrency(row.emi)}</td>
                        <td style={{ color: '#10B981' }}>{formatCurrency(row.principal)}</td>
                        <td style={{ color: '#EF4444' }}>{formatCurrency(row.interest)}</td>
                        <td>{formatCurrency(row.balance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export default EMICalculator;
