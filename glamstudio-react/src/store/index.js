import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useStore = create(
  persist(
    (set, get) => ({
      // Auth
      token: null,
      user: null,
      setToken: (token) => set({ token }),
      setUser:  (user)  => set({ user }),
      logout: () => {
        localStorage.removeItem('token')
        set({ token: null, user: null })
      },

      // Location selector
      currentLocation: null,
      locations: [],
      setCurrentLocation: (location) => set({ currentLocation: location }),
      setLocations: (locations) => {
        const current = get().currentLocation
        set({
          locations,
          currentLocation: current ?? locations[0] ?? null,
        })
      },

      // Calendar date
      calendarDate: new Date().toISOString().split('T')[0],
      setCalendarDate: (date) => set({ calendarDate: date }),

      // Notifications
      notifications: [],
      addNotification: (n) => set(s => ({ notifications: [n, ...s.notifications].slice(0, 20) })),
      clearNotifications: () => set({ notifications: [] }),
    }),
    {
      name: 'glamstudio-store',
      partialize: (s) => ({ token: s.token, user: s.user, currentLocation: s.currentLocation }),
    }
  )
)
