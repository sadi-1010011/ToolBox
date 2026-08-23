import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Settings {
  theme: "light" | "dark" | "system";
}

interface AppState {
  favorites: string[]; // tool IDs
  recent: { id: string; timestamp: number }[]; // tool IDs and access time
  settings: Settings;
  
  // Actions
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  addRecent: (id: string) => void;
  clearRecent: () => void;
  clearFavorites: () => void;
  resetAll: () => void;
  setTheme: (theme: Settings["theme"]) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      favorites: [],
      recent: [],
      settings: {
        theme: "system",
      },

      toggleFavorite: (id) => {
        set((state) => {
          if (state.favorites.includes(id)) {
            return { favorites: state.favorites.filter((f) => f !== id) };
          }
          return { favorites: [...state.favorites, id] };
        });
      },

      isFavorite: (id) => get().favorites.includes(id),

      addRecent: (id) => {
        set((state) => {
          const now = Date.now();
          const filtered = state.recent.filter((r) => r.id !== id);
          const newRecent = [{ id, timestamp: now }, ...filtered].slice(0, 20); // Keep last 20
          return { recent: newRecent };
        });
      },

      clearRecent: () => set({ recent: [] }),
      
      clearFavorites: () => set({ favorites: [] }),

      resetAll: () =>
        set({
          favorites: [],
          recent: [],
          settings: { theme: "system" },
        }),

      setTheme: (theme) =>
        set((state) => ({ settings: { ...state.settings, theme } })),
    }),
    {
      name: "toolbox-storage",
    }
  )
);
