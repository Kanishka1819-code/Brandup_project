import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { AreaChart, Area, PieChart, Pie, Cell, Tooltip, ResponsiveContainer, XAxis, YAxis, CartesianGrid } from 'recharts';

const activityData = [
  { day: 'Mon', files: 3 }, { day: 'Tue', files: 7 }, { day: 'Wed', files: 2 },
  { day: 'Thu', files: 12 }, { day: 'Fri', files: 8 }, { day: 'Sat', files: 5 }, { day: 'Sun', files: 9 },
];

const toolUsageData = [
  { name: 'PDF Tools', value: 40, color: '#EF4444' },
  { name: 'Image Tools', value: 30, color: '#7C3AED' },
  { name: 'Utilities', value: 18, color: '#2563EB' },
  { name: 'Calculators', value: 12, color: '#10B981' },
];

const recentActivity = [
  { tool: 'Merge PDF', files: 3, time: '2 hours ago', icon: '🔗', category: 'pdf' },
  { tool: 'Compress Image', files: 5, time: '5 hours ago', icon: '📉', category: 'image' },
  { tool: 'QR Generator', files: 1, time: '1 day ago', icon: '📱', category: 'utility' },
  { tool: 'EMI Calculator', files: 0, time: '2 days ago', icon: '💳', category: 'calculator' },
  { tool: 'Password Generator', files: 0, time: '3 days ago', icon: '🔑', category: 'utility' },
];

const StatCard = ({ icon, label, value, subtitle, color, trend }) => (
  <motion.div whileHover={{ y: -4, boxShadow: '0 12px 40px rgba(0,0,0,0.1)' }} className="stat-card">
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
      <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', border: `1px solid ${color}20` }}>
        {icon}
      </div>
      {trend && (
        <span style={{ fontSize: '12px', fontWeight: 700, color: trend > 0 ? '#10B981' : '#EF4444', background: trend > 0 ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', padding: '3px 8px', borderRadius: '6px' }}>
          {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
        </span>
      )}
    </div>
    <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: '30px', color: 'var(--text-primary)', lineHeight: 1 }}>{value}</div>
    <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-secondary)', margin: '4px 0 2px' }}>{label}</div>
    {subtitle && <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{subtitle}</div>}
  </motion.div>
);

const Dashboard = () => {
  const { isAuthenticated, user } = useSelector(s => s.auth);
  const [activeSection, setActiveSection] = useState('overview');

  if (!isAuthenticated) {
    return (
      <div style={{ paddingTop: '68px', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: '64px', marginBottom: '20px' }}>🔐</div>
          <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: '28px', color: 'var(--text-primary)', margin: '0 0 12px' }}>Sign In Required</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Please log in to access your dashboard.</p>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: 'overview', icon: '📊', label: 'Overview' },
    { id: 'activity', icon: '📈', label: 'Activity' },
    { id: 'profile', icon: '👤', label: 'Profile' },
    { id: 'settings', icon: '⚙️', label: 'Settings' },
  ];

  return (
    <div style={{ paddingTop: '68px', minHeight: '100vh', background: 'var(--bg-secondary)' }}>
      <div className="container" style={{ padding: '32px 24px' }}>
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '8px' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'linear-gradient(135deg, #2563EB, #7C3AED)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: '20px' }}>
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div>
              <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: '24px', color: 'var(--text-primary)', margin: 0 }}>
                Welcome back, {user?.name?.split(' ')[0] || 'User'}! 👋
              </h1>
              <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '14px' }}>Here's what's happening with your files</p>
            </div>
          </div>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '24px' }}>
          {/* Sidebar */}
          <div>
            <div style={{ background: 'var(--card-bg)', borderRadius: '16px', border: '1px solid var(--border-color)', padding: '12px', position: 'sticky', top: '88px' }}>
              {navItems.map(item => (
                <button key={item.id} onClick={() => setActiveSection(item.id)} className={`sidebar-item ${activeSection === item.id ? 'active' : ''}`} style={{ width: '100%', border: 'none', background: 'none' }}>
                  <span style={{ fontSize: '16px' }}>{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Main Content */}
          <motion.div key={activeSection} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }}>
            {activeSection === 'overview' && (
              <>
                {/* Stats Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
                  <StatCard icon="📄" label="Files Processed" value="127" subtitle="This month" color="#EF4444" trend={12} />
                  <StatCard icon="💾" label="Storage Saved" value="2.4 GB" subtitle="Compressed files" color="#2563EB" trend={8} />
                  <StatCard icon="⚡" label="Tools Used" value="23" subtitle="Unique tools" color="#7C3AED" trend={5} />
                  <StatCard icon="⏱️" label="Time Saved" value="4.2h" subtitle="Estimated" color="#10B981" trend={15} />
                </div>

                {/* Charts Row */}
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', marginBottom: '24px' }}>
                  {/* Activity chart */}
                  <div style={{ background: 'var(--card-bg)', borderRadius: '16px', border: '1px solid var(--border-color)', padding: '24px' }}>
                    <h3 style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text-primary)', margin: '0 0 20px' }}>Weekly Activity</h3>
                    <ResponsiveContainer width="100%" height={200}>
                      <AreaChart data={activityData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorFiles" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2} />
                            <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                        <XAxis dataKey="day" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                        <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                        <Tooltip contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: '10px', fontSize: '13px' }} />
                        <Area type="monotone" dataKey="files" stroke="#2563EB" strokeWidth={2.5} fill="url(#colorFiles)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Tool usage pie */}
                  <div style={{ background: 'var(--card-bg)', borderRadius: '16px', border: '1px solid var(--border-color)', padding: '24px' }}>
                    <h3 style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text-primary)', margin: '0 0 16px' }}>Tool Usage</h3>
                    <ResponsiveContainer width="100%" height={140}>
                      <PieChart>
                        <Pie data={toolUsageData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value">
                          {toolUsageData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                        </Pie>
                        <Tooltip contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '12px' }} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '8px' }}>
                      {toolUsageData.map(d => (
                        <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'space-between' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <div style={{ width: '8px', height: '8px', borderRadius: '2px', background: d.color, flexShrink: 0 }} />
                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{d.name}</span>
                          </div>
                          <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)' }}>{d.value}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Recent Activity */}
                <div style={{ background: 'var(--card-bg)', borderRadius: '16px', border: '1px solid var(--border-color)', padding: '24px' }}>
                  <h3 style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text-primary)', margin: '0 0 16px' }}>Recent Activity</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {recentActivity.map((act, i) => (
                      <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.1 }}
                        style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '12px', borderRadius: '10px', transition: 'background 0.2s' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-secondary)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', flexShrink: 0 }}>
                          {act.icon}
                        </div>
                        <div style={{ flex: 1 }}>
                          <p style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)', margin: 0 }}>{act.tool}</p>
                          <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>{act.files > 0 ? `${act.files} file${act.files > 1 ? 's' : ''} processed` : 'Used'} · {act.time}</p>
                        </div>
                        <span style={{ fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '6px', background: 'var(--bg-secondary)', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                          {act.category}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {activeSection === 'profile' && (
              <div style={{ background: 'var(--card-bg)', borderRadius: '16px', border: '1px solid var(--border-color)', padding: '32px' }}>
                <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: '20px', color: 'var(--text-primary)', margin: '0 0 24px' }}>Profile Settings</h2>
                <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
                  <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, #2563EB, #7C3AED)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', color: 'white', fontWeight: 800, flexShrink: 0 }}>
                    {user?.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                      <div>
                        <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Full Name</label>
                        <input className="input" defaultValue={user?.name} />
                      </div>
                      <div>
                        <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>Email</label>
                        <input className="input" defaultValue={user?.email} type="email" />
                      </div>
                    </div>
                    <button className="btn-primary" style={{ width: 'fit-content', padding: '10px 24px' }}>Save Changes</button>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'settings' && (
              <div style={{ background: 'var(--card-bg)', borderRadius: '16px', border: '1px solid var(--border-color)', padding: '32px' }}>
                <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: '20px', color: 'var(--text-primary)', margin: '0 0 24px' }}>Preferences</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {[
                    { label: 'Email notifications', desc: 'Receive updates about new tools and features', checked: true },
                    { label: 'Newsletter', desc: 'Weekly productivity tips and tool highlights', checked: false },
                    { label: 'Usage analytics', desc: 'Help improve ToolNova with anonymous usage data', checked: true },
                  ].map(s => (
                    <label key={s.label} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', background: 'var(--bg-secondary)', borderRadius: '12px', cursor: 'pointer' }}>
                      <input type="checkbox" defaultChecked={s.checked} style={{ width: '18px', height: '18px', accentColor: '#2563EB' }} />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)' }}>{s.label}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{s.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {activeSection === 'activity' && (
              <div style={{ background: 'var(--card-bg)', borderRadius: '16px', border: '1px solid var(--border-color)', padding: '24px' }}>
                <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: '20px', color: 'var(--text-primary)', margin: '0 0 20px' }}>Full Activity Log</h2>
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr><th>Tool</th><th>Files</th><th>Category</th><th>Time</th></tr>
                    </thead>
                    <tbody>
                      {recentActivity.map((act, i) => (
                        <tr key={i}>
                          <td style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><span>{act.icon}</span> {act.tool}</td>
                          <td>{act.files > 0 ? act.files : '—'}</td>
                          <td><span style={{ textTransform: 'capitalize', fontWeight: 600, fontSize: '12px', padding: '3px 8px', background: 'var(--bg-secondary)', borderRadius: '6px' }}>{act.category}</span></td>
                          <td style={{ color: 'var(--text-muted)' }}>{act.time}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
