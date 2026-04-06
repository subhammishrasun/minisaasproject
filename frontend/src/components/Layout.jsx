import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const NAV_ADMIN = [
  { to: '/dashboard', label: 'Dashboard', icon: '▦' },
  { to: '/users', label: 'Users', icon: '◉' },
  { to: '/activity', label: 'Activity Log', icon: '≡' },
]
const NAV_USER = [
  { to: '/my-activity', label: 'My Activity', icon: '≡' },
]

export default function Layout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }
  const nav = user?.role === 'admin' ? NAV_ADMIN : NAV_USER

  return (
    <div style={s.shell}>
      <aside style={s.sidebar}>
        <div style={s.brand}>
          <span style={s.brandIcon}>⬡</span>
          <span style={s.brandText}>UserFlow</span>
        </div>
        <nav style={s.nav}>
          {nav.map(({ to, label, icon }) => (
            <NavLink key={to} to={to} style={({ isActive }) => ({ ...s.navItem, ...(isActive ? s.navActive : {}) })}>
              <span style={s.navIcon}>{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>
        <div style={s.sidebarBottom}>
          <div style={s.userChip}>
            <div style={s.avatar}>{user?.name?.[0]?.toUpperCase()}</div>
            <div style={s.userInfo}>
              <div style={s.userName}>{user?.name}</div>
              <div style={s.userRole}>{user?.role}</div>
            </div>
          </div>
          <button onClick={handleLogout} style={s.logoutBtn}>Sign out</button>
        </div>
      </aside>
      <main style={s.main}>{children}</main>
    </div>
  )
}

const s = {
  shell: { display: 'flex', height: '100vh', overflow: 'hidden' },
  sidebar: { width: 220, background: 'var(--surface)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', flexShrink: 0 },
  brand: { display: 'flex', alignItems: 'center', gap: 8, padding: '20px 20px 18px', borderBottom: '1px solid var(--border)' },
  brandIcon: { fontSize: 20, color: 'var(--accent)' },
  brandText: { fontFamily: 'var(--mono)', fontSize: 16, fontWeight: 600, letterSpacing: '-0.5px' },
  nav: { flex: 1, padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: 2 },
  navItem: { display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderRadius: 'var(--radius)', color: 'var(--text2)', fontSize: 13, fontWeight: 500, transition: 'all 0.15s', textDecoration: 'none' },
  navActive: { background: 'var(--accent-dim)', color: 'var(--accent)' },
  navIcon: { fontSize: 14, width: 16, textAlign: 'center' },
  sidebarBottom: { padding: '12px 12px 16px', borderTop: '1px solid var(--border)' },
  userChip: { display: 'flex', alignItems: 'center', gap: 10, padding: '8px 4px', marginBottom: 8 },
  avatar: { width: 32, height: 32, borderRadius: '50%', background: 'var(--accent-dim)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13, flexShrink: 0 },
  userInfo: { overflow: 'hidden' },
  userName: { fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  userRole: { fontSize: 11, color: 'var(--text3)', textTransform: 'capitalize' },
  logoutBtn: { width: '100%', background: 'transparent', border: '1px solid var(--border2)', color: 'var(--text2)', borderRadius: 'var(--radius)', padding: '7px 0', fontSize: 12, fontWeight: 500, cursor: 'pointer' },
  main: { flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' },
}
