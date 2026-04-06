export default function StatCards({ stats, loading }) {
  const cards = [
    { label: 'Total Users',  value: stats?.total,     color: 'var(--accent)', bg: 'var(--accent-dim)' },
    { label: 'Active',       value: stats?.active,    color: 'var(--green)',  bg: 'var(--green-dim)'  },
    { label: 'Inactive',     value: stats?.inactive,  color: 'var(--red)',    bg: 'var(--red-dim)'    },
    { label: 'Active 24h',   value: stats?.active24h, color: 'var(--yellow)', bg: 'var(--yellow-dim)' },
    { label: 'Active 7d',    value: stats?.active7d,  color: 'var(--accent)', bg: 'var(--accent-dim)' },
  ]
  return (
    <div style={s.grid}>
      {cards.map(({ label, value, color, bg }) => (
        <div key={label} style={s.card}>
          <div style={{ fontSize: 26, fontWeight: 700, fontFamily: 'var(--mono)', color, marginBottom: 4 }}>
            {loading ? '…' : (value ?? '—')}
          </div>
          <div style={s.label}>{label}</div>
        </div>
      ))}
    </div>
  )
}

const s = {
  grid: { display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 },
  card: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '16px 20px', minWidth: 120, flex: '1 1 120px' },
  label: { fontSize: 12, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.5px' },
}
