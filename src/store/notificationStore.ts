import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

interface State { unreadCount: number }
interface Actions { increment: (by?: number) => void; markAllRead: () => void; setCount: (n: number) => void }

export const useNotificationStore = create<State & Actions>()(
  devtools(
    immer((set) => ({
      unreadCount: 0,
      increment: (by = 1) => set((s) => { s.unreadCount += by; }),
      markAllRead: () => set((s) => { s.unreadCount = 0; }),
      setCount: (n) => set((s) => { s.unreadCount = n; }),
    })),
    { name: 'NotificationStore', enabled: __DEV__ },
  ),
);
