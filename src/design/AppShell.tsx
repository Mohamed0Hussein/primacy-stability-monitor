import { ReactNode } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Boxes, CalendarClock, FilePlus2, LogOut, Moon, Sun } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import { useAuth } from '../contexts/auth-context'
import ROUTE_PATHS from '../constants/route_paths'
import packageJson from '../../package.json'

const NAV = [
  { to: ROUTE_PATHS.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
  { to: ROUTE_PATHS.PRODUCTS_UNDER_TESTING, label: 'Products under testing', icon: Boxes },
  { to: ROUTE_PATHS.WITHDRAWAL_LIST, label: 'Withdrawal schedule', icon: CalendarClock },
  { to: ROUTE_PATHS.INSERT_PRODUCT, label: 'Insert new product', icon: FilePlus2 },
]

function Brand() {
  const { theme } = useTheme()
  return (
    <div className="flex items-center gap-2.5 px-2 pb-6">
      <div
        className="flex h-8 w-8 items-center justify-center font-bold"
        style={{ backgroundColor: theme.colors.accent, color: '#0F2540' }}
      >
        P
      </div>
      <div className="flex flex-col leading-tight">
        <span className="text-[15px] font-semibold">Primacy</span>
        <span className="text-xs" style={{ color: theme.colors.sidebarMuted }}>Stability Monitor</span>
      </div>
    </div>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  const { theme, themeName, toggleTheme } = useTheme()
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const isLogin = location.pathname === ROUTE_PATHS.LOGIN || location.pathname === ROUTE_PATHS.HOME

  if (isLogin || !user) {
    return (
      <div className="flex min-h-screen flex-wrap" style={{ backgroundColor: theme.colors.background }}>
        <div
          className="flex flex-1 basis-[360px] flex-col justify-between p-10"
          style={{ backgroundColor: theme.colors.sidebar, color: theme.colors.sidebarText }}
        >
          <Brand />
          <div>
            <div className="font-mono text-xs uppercase tracking-wide" style={{ color: theme.colors.sidebarMuted }}>
              QC / STABILITY
            </div>
            <p className="mt-2 max-w-sm text-2xl font-semibold leading-snug">
              Every pull, result and edit — scheduled, recorded and traceable.
            </p>
          </div>
          <div className="font-mono text-xs" style={{ color: theme.colors.sidebarMuted }}>v{packageJson.version}</div>
        </div>
        <main className="flex flex-[2] basis-[480px] items-center justify-center">{children}</main>
      </div>
    )
  }

  const handleLogout = async () => {
    await logout()
    navigate(ROUTE_PATHS.LOGIN)
  }

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: theme.colors.background, color: theme.colors.text }}>
      <nav
        aria-label="Main"
        className="sticky top-0 flex h-screen w-[232px] shrink-0 flex-col gap-1 px-4 py-6 print:hidden"
        style={{ backgroundColor: theme.colors.sidebar, color: theme.colors.sidebarText }}
      >
        <Brand />
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className="flex items-center gap-2.5 px-3 py-2.5 text-sm no-underline"
            style={({ isActive }) => ({
              color: isActive ? '#FFFFFF' : theme.colors.sidebarText,
              backgroundColor: isActive ? theme.colors.sidebarActive : 'transparent',
              fontWeight: isActive ? 600 : 400,
              boxShadow: isActive ? `inset 3px 0 0 ${theme.colors.accent}` : undefined,
            })}
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
        <div className="mt-auto flex flex-col gap-2 border-t pt-3 text-xs" style={{ borderColor: theme.colors.sidebarActive, color: theme.colors.sidebarMuted }}>
          <div className="truncate" title={(user as { email?: string }).email}>
            Signed in · {(user as { email?: string }).email || 'User'}
          </div>
          <div>Audit trail on · v{packageJson.version}</div>
          <div className="flex gap-1 pt-1">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex flex-1 items-center justify-center gap-1.5 border px-2 py-1.5"
              style={{ borderColor: theme.colors.sidebarActive, color: theme.colors.sidebarText }}
              aria-label="Toggle dark mode"
            >
              {themeName === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
              {themeName === 'dark' ? 'Light' : 'Dark'}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex flex-1 items-center justify-center gap-1.5 border px-2 py-1.5"
              style={{ borderColor: theme.colors.sidebarActive, color: theme.colors.sidebarText }}
            >
              <LogOut size={14} />
              Log out
            </button>
          </div>
        </div>
      </nav>
      <main className="relative flex min-w-0 flex-1 flex-col">{children}</main>
    </div>
  )
}
