import { useEffect, useState, useCallback } from 'react'
import { format, formatDistanceToNow } from 'date-fns'
import Layout from '../components/Layout.jsx'
import Pagination from '../components/Pagination.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import api from '../utils/api.js'

const mColor = (m) => ({ GET: 'var(--green)', POST: 'var(--accent)', PUT: 'var(--yellow)', PATCH: 'var(--yellow)', DELETE: 'var(--red)' }[m] || 'var(--text2)')

export default function MyActivity() {
  const { user } = useAuth()
  const [logs, setLogs] = useState([])
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0, limit: 10 })
  const [loading, setLoading] = useState(false)

  const fetchLogs = useCallback(async (page = 1) => {
    setLoading(true)
    try {
      const { data } = await api.get('/activity/my', { params: { page, limit: 10 } })
      setLogs(data.data)
      setPagination(data.pagination)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchLogs(1) }, [fetchLogs])

  return (
    <Layout>
      <div style={s.page}>
        <div style={s.header}>
          <div>
            <h1 style={s.title}>My Activity</h1>
            <p style={s.sub}>Logged in as {user?.email}</p>
          </div>
          <div style={s.infoCard}>
            <div style={s.infoRow}>
              <span style={s.infoLabel}>Last Login</span>
              <span style={s.infoValue}>
                {user?.lastLogin ? formatDistanceToNow(new Date(user.lastLogin), { addSuffix: true }) : '—'}
              </span>
            </div>
            <div style={s.infoRow}>
              <span style={s.infoLabel}>Total Events</span>
              <span style={s.infoValue}>{pagination.total}</span>
            </div>
          </div>
        </div>

        <div style={s.tableWrap}>
          {loading ? <div style={s.state}>Loading…</div>
            : logs.length === 0 ? <div style={s.state}>No activity recorded yet.</div>
            : (
              <table style={s.table}>
                <thead>
                  <tr>{['Time', 'Action', 'Method', 'Endpoint', 'Status'].map(h => <th key={h} style={s.th}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {logs.map(log => (
                    <tr key={log._id} style={s.tr}>
                      <td style={{ ...s.td, fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text3)', whiteSpace: 'nowrap' }}>
                        {format(new Date(log.createdAt), 'MMM d, HH:mm:ss')}
                      </td>
                      <td style={s.td}>{log.action}</td>
                      <td style={s.td}>
                        {log.method && (
                          <span style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 700, color: mColor(log.method) }}>
                            {log.method}
                          </span>
                        )}
                      </td>
                      <td style={{ ...s.td, fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text2)' }}>
                        {log.endpoint || '—'}
                      </td>
                      <td style={s.td}>
                        {log.statusCode && (
                          <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: log.statusCode < 400 ? 'var(--green)' : 'var(--red)' }}>
                            {log.statusCode}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
        </div>
        <Pagination pagination={pagination} onPageChange={fetchLogs} />
      </div>
    </Layout>
  )
}

const s = {
  page: { padding: '28px 32px', overflowY: 'auto', height: '100%', display: 'flex', flexDirection: 'column' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  title: { fontSize: 22, fontWeight: 700, marginBottom: 2 },
  sub: { fontSize: 13, color: 'var(--text2)' },
  infoCard: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '12px 20px', display: 'flex', gap: 24 },
  infoRow: { display: 'flex', flexDirection: 'column', gap: 2 },
  infoLabel: { fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px' },
  infoValue: { fontSize: 14, fontWeight: 600 },
  tableWrap: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'auto', flex: 1 },
  state: { padding: '40px 24px', textAlign: 'center', color: 'var(--text3)', fontSize: 14 },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: 11, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' },
  tr: { borderBottom: '1px solid var(--border)' },
  td: { padding: '12px 16px', fontSize: 13 },
}
