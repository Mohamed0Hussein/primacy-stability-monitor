import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import axios from 'axios';
import { useQueryClient } from '@tanstack/react-query';
import { RefreshCw, WifiOff } from 'lucide-react';

import { useTheme } from '../hooks/useTheme';
import { useToast } from '../hooks/useToast';
import { serverStatus } from '../services/serverStatus';
import { BASE_URL } from '../utils/axios';

// Backoff between health checks while the server is unreachable.
const RETRY_DELAYS_MS = [3000, 5000, 10000, 20000, 30000];

export function ServerStatusBanner() {
  const { theme } = useTheme();
  const { success } = useToast();
  const queryClient = useQueryClient();
  const offline = useSyncExternalStore(serverStatus.subscribe, serverStatus.isOffline);

  const [secondsLeft, setSecondsLeft] = useState(0);
  const [checking, setChecking] = useState(false);
  const attempt = useRef(0);
  const nextCheckAt = useRef(0);
  const checkingRef = useRef(false);
  checkingRef.current = checking;

  const check = useCallback(async () => {
    setChecking(true);
    try {
      // Plain axios: /health must not go through the auth/refresh interceptor.
      await axios.get(`${BASE_URL}/health`, { timeout: 10000 });
      serverStatus.markOnline();
    } catch {
      attempt.current = Math.min(attempt.current + 1, RETRY_DELAYS_MS.length - 1);
      nextCheckAt.current = Date.now() + RETRY_DELAYS_MS[attempt.current];
    } finally {
      setChecking(false);
    }
  }, []);

  // Poll with backoff while offline.
  useEffect(() => {
    if (!offline) return;
    attempt.current = 0;
    nextCheckAt.current = Date.now() + RETRY_DELAYS_MS[0];
    const tick = setInterval(() => {
      const left = Math.max(0, Math.ceil((nextCheckAt.current - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0 && !checkingRef.current) {
        nextCheckAt.current = Number.POSITIVE_INFINITY; // until check() reschedules
        void check();
      }
    }, 500);
    const onOnline = () => { nextCheckAt.current = Date.now(); };
    window.addEventListener('online', onOnline);
    return () => {
      clearInterval(tick);
      window.removeEventListener('online', onOnline);
    };
  }, [offline, check]);

  // Back online: reload everything that may have failed meanwhile.
  const wasOffline = useRef(false);
  useEffect(() => {
    if (offline) {
      wasOffline.current = true;
    } else if (wasOffline.current) {
      wasOffline.current = false;
      queryClient.invalidateQueries();
      success('Reconnected to the server');
    }
  }, [offline, queryClient, success]);

  if (!offline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[55] flex items-center gap-3 rounded-lg px-4 py-2 shadow-lg text-sm"
      style={{ backgroundColor: theme.colors.surface, color: theme.colors.text, border: `1px solid ${theme.colors.warning}` }}
    >
      <WifiOff size={16} style={{ color: theme.colors.warning }} />
      <span>
        Can't reach the server.{' '}
        {checking ? 'Checking…' : `Retrying in ${secondsLeft}s`}
      </span>
      <button
        type="button"
        disabled={checking}
        onClick={() => { nextCheckAt.current = Date.now(); }}
        className="flex items-center gap-1 font-semibold disabled:opacity-50"
        style={{ color: theme.colors.primary }}
      >
        <RefreshCw size={14} className={checking ? 'animate-spin' : undefined} />
        Retry now
      </button>
    </div>
  );
}
