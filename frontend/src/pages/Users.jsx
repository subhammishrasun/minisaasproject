import { useEffect, useState, useCallback, useRef } from 'react'
import { formatDistanceToNow } from 'date-fns'
import Layout from '../components/Layout.jsx'
import UserModal from '../components/UserModal.jsx'
import ConfirmModal from '../components/ConfirmModal.jsx'
import Pagination from '../components/Pagination.jsx'
import api from '../utils/api.js'

const FILTERS = [
  { value: 'all',      label: 'All Users'    },
  { value: 'active24h', label: 'Active 24h'  },
  { value: 'active7d',  label: 'Active 7d'   },
  { value: 'inactive',  label: 'Inactive'    },
]

export default function Users() {
  const [users, setUsers] = useState([])
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0, limit: 10 })
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [editUser, setEditUser] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const debounceRef = useRef(null)

  const fetchUsers = useCallback(async (page = 1) => {
    setLoading(true)
    try {
      const { data } = await api.get('/users', { params: { page, limit: 10, filter, search } })
      setUsers(data.data)
      setPagination(data.pagination)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [filter, search])

  useEffect(() => { fetchUsers(1) }, [fetchUsers])

  const handleSearchInput = (val) => {
    setSearchInput(val)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => setSearch(val), 400)
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await api.delete(`/users/${deleteTarget._id}`)
      setDeleteTarget(null)
      fetchUsers(pagination.page)
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed')
    } finally {
      setDeleting(false)
    }
  }

  const openCreate = () => { setEditUser(null); setShowModal(true) }
  const openEdit = (u) => { setEditUser(u); setShowModal(true) }

  return (
    <Layout>
      <div style={s.page}>
        <div style={s.header}>
          <div>
            <h1 style={s.title}>Users</h1>
            <p style={s.sub}>{pagination.total} total users</p>
          </div>
          <button onClick={openCreate} style={s.createBtn}>+ New User</button>
        </div>

        <div style={s.toolbar}>
          <div style={s.filterTabs}>
            {FILTERS.map(f => (
              <button key={f.value} onClick={() => setFilter(f.value)}
                style={{ ...s.filterTab, ...(filter === f.value ? s.filterTabActive : {}) }}>
                {f.label}
              </button>
            ))}
          </div>
          <input type="search" placeholder="Search name or email…" value={searchInput}
            onChange={e => handleSearchInput(e.target.value)} style={s.search} />
        </div>

        <div style={s.tableWrap}>
          {loading
            ? <div style={s.state}>Loading users…</div>
            : users.length === 0
              ? <div style={s.state}>No users found.</div>
              : (
                <table style={s.table}>
                  <thead>
                    <tr>{['Name','Email','Role','Status','Last Login','Last Activity','Actions'].map(h => <th key={h} style={s.th}>{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u._id} style={s.tr}>
                        <td style={s.td}>
                          <div style={s.nameCell}>
                            <div style={s.avatar}>{u.name[0].toUpperCase()}</div>
                            <span style={{ fontWeight: 500 }}>{u.name}</span>
                          </div>
                        </td>
                        <td style={{ ...s.td, fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text2)' }}>{u.email}</td>
                        <td style={s.td}>
                          <span style={{ ...s.badge, ...(u.role === 'admin' ? s.bBlue : s.bGray) }}>{u.role}</span>
                        </td>
                        <td style={s.td}>
                          <span style={{ ...s.badge, ...(u.status === 'Active' ? s.bGreen : s.bRed) }}>{u.status}</span>
                        </td>
                        <td style={{ ...s.td, color: 'var(--text3)', fontSize: 12 }}>
                          {u.lastLogin ? formatDistanceToNow(new Date(u.lastLogin), { addSuffix: true }) : '—'}
                        </td>
                        <td style={{ ...s.td, color: 'var(--text3)', fontSize: 12 }}>
                          {u.lastActivity ? formatDistanceToNow(new Date(u.lastActivity), { addSuffix: true }) : '—'}
                        </td>
                        <td style={s.td}>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button onClick={() => openEdit(u)} style={s.editBtn}>Edit</button>
                            <button onClick={() => setDeleteTarget(u)} style={s.deleteBtn}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )
          }
        </div>

        <Pagination pagination={pagination} onPageChange={fetchUsers} />
      </div>

      {showModal && (
        <UserModal user={editUser} onClose={() => setShowModal(false)} onSaved={() => fetchUsers(pagination.page)} />
      )}
      {deleteTarget && (
        <ConfirmModal
          message={`Delete "${deleteTarget.name}"? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}
    </Layout>
  )
}

const s = {
  page: { padding: '28px 32px', overflowY: 'auto', height: '100%', display: 'flex', flexDirection: 'column' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  title: { fontSize: 22, fontWeight: 700, marginBottom: 2 },
  sub: { fontSize: 13, color: 'var(--text2)' },
  createBtn: { background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 'var(--radius)', padding: '9px 18px', fontSize: 13, fontWeight: 600 },
  toolbar: { display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16, flexWrap: 'wrap' },
  filterTabs: { display: 'flex', gap: 4, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 3 },
  filterTab: { background: 'transparent', border: 'none', color: 'var(--text2)', borderRadius: 4, padding: '6px 12px', fontSize: 12, fontWeight: 500, cursor: 'pointer' },
  filterTabActive: { background: 'var(--surface2)', color: 'var(--text)', boxShadow: 'var(--shadow)' },
  search: { width: 240, padding: '8px 12px', fontSize: 13 },
  tableWrap: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'auto', flex: 1 },
  state: { padding: '40px 24px', textAlign: 'center', color: 'var(--text3)', fontSize: 14 },
  table: { width: '100%', borderCollapse: 'collapse', minWidth: 700 },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: 11, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' },
  tr: { borderBottom: '1px solid var(--border)' },
  td: { padding: '12px 16px', fontSize: 13 },
  nameCell: { display: 'flex', alignItems: 'center', gap: 10 },
  avatar: { width: 28, height: 28, borderRadius: '50%', background: 'var(--accent-dim)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 },
  badge: { fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 4 },
  bGreen: { background: 'var(--green-dim)', color: 'var(--green)' },
  bRed:   { background: 'var(--red-dim)',   color: 'var(--red)'   },
  bBlue:  { background: 'var(--accent-dim)',color: 'var(--accent)' },
  bGray:  { background: 'var(--surface2)',  color: 'var(--text2)' },
  editBtn:   { background: 'var(--accent-dim)', color: 'var(--accent)', border: 'none', borderRadius: 4, padding: '4px 12px', fontSize: 12, fontWeight: 500, cursor: 'pointer' },
  deleteBtn: { background: 'var(--red-dim)',    color: 'var(--red)',    border: 'none', borderRadius: 4, padding: '4px 12px', fontSize: 12, fontWeight: 500, cursor: 'pointer' },
}
