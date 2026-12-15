import { ReactNode, useCallback, useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { LogOut, Moon, Sun } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import { useAuth } from '../contexts/auth-context'
import ROUTE_PATHS from '../constants/route_paths'
import packageJson from '../../package.json'
import { CommandPalette } from './CommandPalette'
import { PaletteContext } from './palette-context'
import { CONDITION_COLORS, TEMPS, TEMP_LABELS } from './conditions'

const NAV = [
  { to: ROUTE_PATHS.DASHBOARD, label: 'Dashboard' },
  { to: ROUTE_PATHS.WITHDRAWAL_LIST, label: 'Pull board' },
  { to: ROUTE_PATHS.PRODUCTS_UNDER_TESTING, label: 'Products under testing' },
  { to: ROUTE_PATHS.INSERT_PRODUCT, label: 'New product' },
]

export function AppShell({ children }: { children: ReactNode }) {
  const { theme, themeName, toggleTheme } = useTheme()
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [paletteOpen, setPaletteOpen] = useState(false)
  const openPalette = useCallback(() => setPaletteOpen(true), [])
  // Close the palette whenever the route changes (e.g. browser back).
  const [paletteRoute, setPaletteRoute] = useState(location.pathname + location.search)
  if (paletteRoute !== location.pathname + location.search) {
    setPaletteRoute(location.pathname + location.search)
    setPaletteOpen(false)
  }
  const isLogin = location.pathname === ROUTE_PATHS.LOGIN || location.pathname === ROUTE_PATHS.HOME
  const activeTemp = location.pathname === ROUTE_PATHS.WITHDRAWAL_LIST ? params.get('cond') : null

  useEffect(() => {
    if (isLogin || !user) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen(o => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isLogin, user])

  if (isLogin || !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-6" style={{ backgroundColor: theme.colors.background, color: theme.colors.text }}>
        <div className="flex items-center gap-2 font-semibold">
          <span className="h-5 w-5 rounded-[5px]" style={{ backgroundColor: theme.colors.accent }} /> Primacy QC
        </div>
        <div className="w-full max-w-md [&>*]:!p-0 [&>*]:!min-h-0">{children}</div>
        <div className="font-mono text-xs" style={{ color: theme.colors.textSecondary }}>pull planner · v{packageJson.version}</div>
      </div>
    )
  }

  const link = (active: boolean) => ({
    color: active ? theme.colors.text : theme.colors.textSecondary,
    backgroundColor: active ? theme.colors.surfaceVariant : 'transparent',
  })

  return (
    <PaletteContext.Provider value={{ open: openPalette }}>
      <div className="flex min-h-screen" style={{ backgroundColor: theme.colors.background, color: theme.colors.text }}>
        <nav
          aria-label="Main"
          className="sticky top-0 flex h-screen w-[200px] shrink-0 flex-col gap-0.5 border-r px-3 py-4 text-[13px] print:hidden"
          style={{ borderColor: theme.colors.line }}
        >
          <div className="flex items-center gap-2 px-2 pb-4 pt-1 font-semibold">
            <span className="h-5 w-5 rounded-[5px]" style={{ backgroundColor: theme.colors.accent }} /> Primacy QC
          </div>
          {NAV.map(({ to, label }) => (
            <NavLink key={to} to={to} end className="rounded-md px-2 py-2" style={({ isActive }) => link(isActive && !(to === ROUTE_PATHS.WITHDRAWAL_LIST && activeTemp))}>
              {label}
            </NavLink>
          ))}
          <div className="mx-2 mb-1.5 mt-4 text-[11px]" style={{ color: theme.colors.textSecondary }}>Conditions</div>
          {TEMPS.map(t => (
            <button
              key={t}
              type="button"
              onClick={() => navigate(activeTemp === t ? ROUTE_PATHS.WITHDRAWAL_LIST : `${ROUTE_PATHS.WITHDRAWAL_LIST}?cond=${t}`)}
              className="flex items-center gap-2 rounded-md px-2 py-1.5 text-left"
              style={link(activeTemp === t)}
              aria-pressed={activeTemp === t}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: CONDITION_COLORS[t].dot }} />
              {TEMP_LABELS[t]}
            </button>
          ))}
          <div className="mt-auto flex flex-col gap-1 border-t pt-3" style={{ borderColor: theme.colors.line }}>
            <div className="truncate px-2 text-xs" style={{ color: theme.colors.textSecondary }} title={(user as { email?: string }).email}>
              {(user as { email?: string }).email}
            </div>
            <button type="button" onClick={toggleTheme} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-left" style={link(false)}>
              {themeName === 'dark' ? <Sun size={14} /> : <Moon size={14} />} {themeName === 'dark' ? 'Light mode' : 'Dark mode'}
            </button>
            <button
              type="button"
              onClick={async () => { await logout(); navigate(ROUTE_PATHS.LOGIN) }}
              className="flex items-center gap-2 rounded-md px-2 py-1.5 text-left"
              style={link(false)}
            >
              <LogOut size={14} /> Log out
            </button>
            <div className="px-2 pt-1 font-mono text-[11px]" style={{ color: theme.colors.textSecondary }}>v{packageJson.version}</div>
          </div>
        </nav>
        <main className="relative flex min-w-0 flex-1 flex-col">{children}</main>
      </div>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </PaletteContext.Provider>
  )
}
