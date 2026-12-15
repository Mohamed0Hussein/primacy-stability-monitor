// Tiny store tracking whether the backend is reachable. The axios
// interceptor feeds it; ServerStatusBanner reads it and drives recovery.
type Listener = () => void;

let offline = false;
const listeners = new Set<Listener>();

function set(next: boolean) {
  if (offline === next) return;
  offline = next;
  listeners.forEach((l) => l());
}

export const serverStatus = {
  isOffline: () => offline,
  markOffline: () => set(true),
  markOnline: () => set(false),
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  },
};

// No response at all (network down, DNS, CORS-less failure) or a gateway /
// unavailable status means the server — or its database — is down.
export function isServerDownError(error: { response?: { status?: number } } | null | undefined) {
  if (!error) return false;
  const status = error.response?.status;
  return status === undefined || status === 502 || status === 503 || status === 504;
}
