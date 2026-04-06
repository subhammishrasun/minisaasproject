export default function Pagination({ pagination, onPageChange }) {
  const { page, pages, total, limit } = pagination
  if (!pages || pages <= 1) return null

  const from = (page - 1) * limit + 1
  const to = Math.min(page * limit, total)

  const pageNums = Array.from({ length: pages }, (_, i) => i + 1)
    .filter(p => p === 1 || p === pages || Math.abs(p - page) <= 1)
    .reduce((acc, p, i, arr) => {
      if (i > 0 && p - arr[i - 1] > 1) acc.push('…')
      acc.push(p)
      return acc
    }, [])

  return (
    <div style={s.wrap}>
      <span style={s.info}>{from}–{to} of {total}</span>
      <div style={s.controls}>
        <Btn onClick={() => onPageChange(page - 1)} disabled={page <= 1}>← Prev</Btn>
        {pageNums.map((p, i) =>
          p === '…'
            ? <span key={`e${i}`} style={s.ellipsis}>…</span>
            : <Btn key={p} onClick={() => onPageChange(p)} active={p === page}>{p}</Btn>
        )}
        <Btn onClick={() => onPageChange(page + 1)} disabled={page >= pages}>Next →</Btn>
      </div>
    </div>
  )
}

function Btn({ children, onClick, disabled, active }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      background: active ? 'var(--accent)' : 'transparent',
      border: '1px solid var(--border)',
      color: active ? '#fff' : 'var(--text2)',
      borderColor: active ? 'var(--accent)' : 'var(--border)',
      borderRadius: 'var(--radius)',
      padding: '5px 10px',
      fontSize: 12,
      cursor: disabled ? 'default' : 'pointer',
      opacity: disabled ? 0.4 : 1,
    }}>
      {children}
    </button>
  )
}

const s = {
  wrap: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderTop: '1px solid var(--border)' },
  info: { fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--mono)' },
  controls: { display: 'flex', gap: 4, alignItems: 'center' },
  ellipsis: { color: 'var(--text3)', fontSize: 12, padding: '0 4px' },
}
