import { ReactNode } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { LogOut, Moon, Sun } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import { useAuth } from '../contexts/auth-context'
import ROUTE_PATHS from '../constants/route_paths'
import packageJson from '../../package.json'
import { SearchBox } from './SearchBox'

const NAV = [
  { to: ROUTE_PATHS.DASHBOARD, label: 'Today' },
  { to: ROUTE_PATHS.PRODUCTS_UNDER_TESTING, label: 'Batches' },
  { to: ROUTE_PATHS.WITHDRAWAL_LIST, label: 'Withdrawals' },
  { to: ROUTE_PATHS.INSERT_PRODUCT, label: 'New batch' },
]

export function Logo({ size = 24 }: { size?: number }) {
  const { theme } = useTheme()
  return (
    <span
      className="inline-block shrink-0 rounded-full"
      style={{ width: size, height: size, border: `${Math.round(size / 4)}px solid ${theme.colors.primary}` }}
    />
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
      <div className="flex min-h-screen flex-col items-center px-6 py-14" style={{ backgroundColor: theme.colors.background, color: theme.colors.text }}>
        <div className="flex items-center gap-2 text-lg font-bold"><Logo size={28} /> Primacy</div>
        <h1 className="mt-6 text-center text-4xl font-semibold">The stability notebook</h1>
        <p className="mt-2 text-center text-sm" style={{ color: theme.colors.textSecondary }}>
          Every batch, every pull, every result — in one record.
        </p>
        <div className="mt-6 flex w-full justify-center [&>*]:!p-0 [&>*]:!min-h-0">{children}</div>
        <p className="mt-auto pt-10 font-mono text-xs" style={{ color: theme.colors.muted }}>v{packageJson.version}</p>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col" style={{ backgroundColor: theme.colors.background, color: theme.colors.text }}>
      <header
        className="sticky top-0 z-40 flex flex-wrap items-center gap-x-6 gap-y-2 border-b px-8 py-3 print:hidden"
        style={{ borderColor: theme.colors.border, backgroundColor: theme.colors.background }}
      >
        <NavLink to={ROUTE_PATHS.DASHBOARD} className="flex items-center gap-2 font-bold" style={{ color: theme.colors.text }}>
          <Logo /> Primacy
        </NavLink>
        <nav aria-label="Main" className="flex gap-1">
          {NAV.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className="rounded-pill px-3 py-1.5 text-[13px]"
              style={({ isActive }) => ({
                color: isActive ? theme.colors.text : theme.colors.textSecondary,
                backgroundColor: isActive ? theme.colors.chip : 'transparent',
                fontWeight: isActive ? 600 : 500,
              })}
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <SearchBox />
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="flex h-10 w-10 items-center justify-center rounded-full border"
            style={{ borderColor: theme.colors.border, color: theme.colors.textSecondary }}
          >
            {themeName === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            type="button"
            onClick={async () => { await logout(); navigate(ROUTE_PATHS.LOGIN) }}
            title={(user as { email?: string }).email}
            className="flex h-10 items-center gap-1.5 rounded-pill border px-3 text-[13px]"
            style={{ borderColor: theme.colors.border, color: theme.colors.textSecondary }}
          >
            <LogOut size={14} /> Log out
          </button>
        </div>
      </header>
      <main className="relative flex min-w-0 flex-1 flex-col">{children}</main>
    </div>
  )
}
