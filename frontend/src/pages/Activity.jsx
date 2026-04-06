import { useEffect, useState, useCallback } from 'react'
import { format } from 'date-fns'
import Layout from '../components/Layout.jsx'
import Pagination from '../components/Pagination.jsx'
import api from '../utils/api.js'

const mColor = (m) => ({ GET: 'var(--green)', POST: 'var(--accent)', PUT: 'var(--yellow)', PATCH: 'var(--yellow)', DELETE: 'var(--red)' }[m] || 'var(--text2)')
const mBg    = (m) => ({ GET: 'var(--green-dim)', POST: 'var(--accent-dim)', PUT: 'var(--yellow-dim)', PATCH: 'var(--yellow-dim)', DELETE: 'var(--red-dim)' }[m] || 'var(--surface2)')

export default function ActivityPage() {
  const [logs, setLogs] = useState([])
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0, limit: 20 })
  const [loading, setLoading] = useState(false)

  const fetchLogs = useCallback(async (page = 1) => {
    setLoading(true)
    try {
      const { data } = await api.get('/activity', { params: { page, limit: 20 } })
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
          <h1 style={s.title}>Activity Log</h1>
          <p style={s.sub}>{pagination.total} total events</p>
        </div>
        <div style={s.tableWrap}>
          {loading ? <div style={s.state}>Loading…</div>
            : logs.length === 0 ? <div style={s.state}>No activity yet.</div>
            : (
              <table style={s.table}>
                <thead>
                  <tr>{['Time','User','Action','Method','Endpoint','Status'].map(h => <th key={h} style={s.th}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {logs.map(log => (
                    <tr key={log._id} style={s.tr}>
                      <td style={{ ...s.td, fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text3)', whiteSpace: 'nowrap' }}>
                        {format(new Date(log.createdAt), 'MMM d, HH:mm:ss')}
                      </td>
                      <td style={s.td}>
                        {log.user
                          ? <div><div style={{ fontSize: 13, fontWeight: 500 }}>{log.user.name}</div><div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--mono)' }}>{log.user.email}</div></div>
                          : <span style={{ color: 'var(--text3)' }}>—</span>}
                      </td>
                      <td style={s.td}>{log.action}</td>
                      <td style={s.td}>
                        {log.method && <span style={{ ...s.badge, background: mBg(log.method), color: mColor(log.method) }}>{log.method}</span>}
                      </td>
                      <td style={{ ...s.td, fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text2)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {log.endpoint || '—'}
                      </td>
                      <td style={s.td}>
                        {log.statusCode && <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: log.statusCode < 400 ? 'var(--green)' : 'var(--red)' }}>{log.statusCode}</span>}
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
  header: { marginBottom: 20 },
  title: { fontSize: 22, fontWeight: 700, marginBottom: 2 },
  sub: { fontSize: 13, color: 'var(--text2)' },
  tableWrap: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'auto', flex: 1 },
  state: { padding: '40px 24px', textAlign: 'center', color: 'var(--text3)', fontSize: 14 },
  table: { width: '100%', borderCollapse: 'collapse', minWidth: 700 },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: 11, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' },
  tr: { borderBottom: '1px solid var(--border)' },
  td: { padding: '12px 16px', fontSize: 13 },
  badge: { fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 4, fontFamily: 'var(--mono)' },
}
