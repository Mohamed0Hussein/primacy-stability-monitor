import { GlobalLoadingBar } from '../components/common/GlobalLoadingBar'
import { UpdateNotifier } from '../components/UpdateNotifier'
import { ServerStatusBanner } from '../components/ServerStatusBanner'
import { AppShell } from '../design/AppShell'

export const AppLayout = ({ children }: { children: React.ReactNode }) => (
  <>
    <GlobalLoadingBar />
    <AppShell>{children}</AppShell>
    <ServerStatusBanner />
    <UpdateNotifier />
  </>
)
