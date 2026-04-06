import { useState, useEffect } from 'react'
import api from '../utils/api.js'

export default function UserModal({ user, onClose, onSaved }) {
  const isEdit = !!user
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    password: '',
    role: user?.role || 'user',
    status: user?.status || 'Active',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const payload = { ...form }
      if (isEdit && !payload.password) delete payload.password
      if (isEdit) await api.put(`/users/${user._id}`, payload)
      else await api.post('/users', payload)
      onSaved()
      onClose()
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }))

  return (
    <div style={s.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={s.modal}>
        <div style={s.header}>
          <h2 style={s.title}>{isEdit ? 'Edit User' : 'Create User'}</h2>
          <button onClick={onClose} style={s.closeBtn}>✕</button>
        </div>

        {error && <div style={s.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={s.form}>
          <div style={s.row}>
            <Field label="Full Name">
              <input value={form.name} onChange={set('name')} placeholder="John Doe" required />
            </Field>
            <Field label="Email">
              <input type="email" value={form.email} onChange={set('email')} placeholder="john@example.com" required />
            </Field>
          </div>
          <div style={s.row}>
            <Field label={isEdit ? 'New Password (optional)' : 'Password'}>
              <input type="password" value={form.password} onChange={set('password')}
                placeholder={isEdit ? 'Leave blank to keep current' : 'Min. 6 chars'}
                required={!isEdit} minLength={isEdit ? 0 : 6} />
            </Field>
            <Field label="Role">
              <select value={form.role} onChange={set('role')}>
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </Field>
          </div>
          <Field label="Status">
            <select value={form.status} onChange={set('status')}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </Field>
          <div style={s.actions}>
            <button type="button" onClick={onClose} style={s.cancelBtn}>Cancel</button>
            <button type="submit" style={s.submitBtn} disabled={loading}>
              {loading ? 'Saving…' : isEdit ? 'Save Changes' : 'Create User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
      <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</label>
      {children}
    </div>
  )
}

const s = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: 24 },
  modal: { background: 'var(--surface)', border: '1px solid var(--border2)', borderRadius: 'var(--radius-lg)', width: '100%', maxWidth: 540, boxShadow: 'var(--shadow-lg)' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px', borderBottom: '1px solid var(--border)' },
  title: { fontSize: 16, fontWeight: 700 },
  closeBtn: { background: 'none', border: 'none', color: 'var(--text2)', fontSize: 16, cursor: 'pointer', padding: 4 },
  error: { margin: '0 24px', marginTop: 16, background: 'var(--red-dim)', border: '1px solid var(--red)', color: 'var(--red)', borderRadius: 'var(--radius)', padding: '10px 14px', fontSize: 13 },
  form: { padding: 24, display: 'flex', flexDirection: 'column', gap: 16 },
  row: { display: 'flex', gap: 16 },
  actions: { display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 },
  cancelBtn: { background: 'transparent', border: '1px solid var(--border2)', color: 'var(--text2)', borderRadius: 'var(--radius)', padding: '8px 20px', fontSize: 13, fontWeight: 500, cursor: 'pointer' },
  submitBtn: { background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 'var(--radius)', padding: '8px 20px', fontSize: 13, fontWeight: 600, cursor: 'pointer' },
}
