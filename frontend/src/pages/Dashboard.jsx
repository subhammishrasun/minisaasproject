import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import { useAuth } from '../context/AuthContext.jsx'
import Layout from '../components/Layout.jsx'
import StatCards from '../components/StatCards.jsx'
import api from '../utils/api.js'

const methodColor = (m) =>
  ({ GET: 'var(--green)', POST: 'var(--accent)', PUT: 'var(--yellow)', DELETE: 'var(--red)', PATCH: 'var(--yellow)' }[m] || 'var(--text2)')

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [recentUsers, setRecentUsers] = useState([])
  const [recentLogs, setRecentLogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/users/stats/summary'),
      api.get('/users?limit=5&sortBy=createdAt&order=desc'),
      api.get('/activity?limit=8'),
    ])
      .then(([s, u, a]) => {
        setStats(s.data.data)
        setRecentUsers(u.data.data)
        setRecentLogs(a.data.data)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  return (
    <Layout>
      <div style={s.page}>
        <div style={s.header}>
          <div>
            <h1 style={s.title}>Dashboard</h1>
            <p style={s.sub}>Welcome back, {user?.name}</p>
          </div>
          <Link to="/users" style={s.cta}>Manage Users →</Link>
        </div>

        <StatCards stats={stats} loading={loading} />

        <div style={s.grid}>
          {/* Recent Users */}
          <div style={s.panel}>
            <div style={s.panelHeader}>
              <h2 style={s.panelTitle}>Recent Users</h2>
              <Link to="/users" style={s.panelLink}>View all</Link>
            </div>
            {loading ? <p style={s.empty}>Loading…</p> : recentUsers.length === 0 ? <p style={s.empty}>No users yet.</p> : (
              <table style={s.table}>
                <thead>
                  <tr>{['Name', 'Email', 'Status', 'Last Activity'].map(h => <th key={h} style={s.th}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {recentUsers.map(u => (
                    <tr key={u._id} style={s.tr}>
                      <td style={s.td}>{u.name}</td>
                      <td style={{ ...s.td, color: 'var(--text2)', fontFamily: 'var(--mono)', fontSize: 12 }}>{u.email}</td>
                      <td style={s.td}>
                        <span style={{ ...s.badge, ...(u.status === 'Active' ? s.bGreen : s.bRed) }}>{u.status}</span>
                      </td>
                      <td style={{ ...s.td, color: 'var(--text3)', fontSize: 12 }}>
                        {u.lastActivity ? formatDistanceToNow(new Date(u.lastActivity), { addSuffix: true }) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Activity Log */}
          <div style={s.panel}>
            <div style={s.panelHeader}>
              <h2 style={s.panelTitle}>Recent Activity</h2>
              <Link to="/activity" style={s.panelLink}>View all</Link>
            </div>
            {loading ? <p style={s.empty}>Loading…</p> : recentLogs.length === 0 ? <p style={s.empty}>No activity yet.</p> : (
              <div>
                {recentLogs.map(log => (
                  <div key={log._id} style={s.logItem}>
                    <div style={s.logDot} />
                    <div style={s.logContent}>
                      <span style={s.logAction}>{log.action}</span>
                      <span style={s.logMeta}>
                        {log.user?.name} · {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    <span style={{ fontSize: 11, fontFamily: 'var(--mono)', fontWeight: 600, color: methodColor(log.method) }}>{log.method}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}

const s = {
  page: { padding: '28px 32px', overflowY: 'auto', height: '100%' },
  header: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 },
  title: { fontSize: 22, fontWeight: 700, marginBottom: 2 },
  sub: { fontSize: 13, color: 'var(--text2)' },
  cta: { background: 'var(--accent)', color: '#fff', padding: '8px 18px', borderRadius: 'var(--radius)', fontSize: 13, fontWeight: 600 },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  panel: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' },
  panelHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', borderBottom: '1px solid var(--border)' },
  panelTitle: { fontSize: 14, fontWeight: 600 },
  panelLink: { fontSize: 12, color: 'var(--accent)' },
  empty: { padding: '20px 18px', color: 'var(--text3)', fontSize: 13 },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '10px 18px', textAlign: 'left', fontSize: 11, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid var(--border)' },
  tr: { borderBottom: '1px solid var(--border)' },
  td: { padding: '10px 18px', fontSize: 13 },
  badge: { fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 4 },
  bGreen: { background: 'var(--green-dim)', color: 'var(--green)' },
  bRed: { background: 'var(--red-dim)', color: 'var(--red)' },
  logItem: { display: 'flex', alignItems: 'center', gap: 12, padding: '10px 18px', borderBottom: '1px solid var(--border)' },
  logDot: { width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', flexShrink: 0 },
  logContent: { flex: 1, overflow: 'hidden' },
  logAction: { display: 'block', fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  logMeta: { fontSize: 11, color: 'var(--text3)' },
}
