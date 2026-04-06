export default function ConfirmModal({ message, onConfirm, onCancel, loading }) {
  return (
    <div style={s.overlay} onClick={(e) => e.target === e.currentTarget && onCancel()}>
      <div style={s.modal}>
        <div style={s.icon}>⚠</div>
        <h3 style={s.title}>Confirm Action</h3>
        <p style={s.msg}>{message}</p>
        <div style={s.actions}>
          <button onClick={onCancel} style={s.cancelBtn}>Cancel</button>
          <button onClick={onConfirm} style={s.deleteBtn} disabled={loading}>
            {loading ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}

const s = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 24 },
  modal: { background: 'var(--surface)', border: '1px solid var(--border2)', borderRadius: 'var(--radius-lg)', padding: '32px 28px', maxWidth: 380, width: '100%', textAlign: 'center', boxShadow: 'var(--shadow-lg)' },
  icon: { fontSize: 32, marginBottom: 12, color: 'var(--red)' },
  title: { fontSize: 16, fontWeight: 700, marginBottom: 8 },
  msg: { fontSize: 13, color: 'var(--text2)', lineHeight: 1.6, marginBottom: 24 },
  actions: { display: 'flex', gap: 10, justifyContent: 'center' },
  cancelBtn: { background: 'transparent', border: '1px solid var(--border2)', color: 'var(--text2)', borderRadius: 'var(--radius)', padding: '8px 24px', fontSize: 13, fontWeight: 500, cursor: 'pointer' },
  deleteBtn: { background: 'var(--red)', color: '#fff', border: 'none', borderRadius: 'var(--radius)', padding: '8px 24px', fontSize: 13, fontWeight: 600, cursor: 'pointer' },
}
