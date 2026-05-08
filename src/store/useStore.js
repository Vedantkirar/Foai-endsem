import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useStore = create(
  persist(
    (set, get) => ({
      theme: 'dark',
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),

      issPositions: [], // last 15 points
      issSpeeds: [], // last 30 speed measurements
      astronauts: [],
      astronautsCount: 0,
      currentLocationName: 'Loading...',

      addISSPosition: (position) =>
        set((state) => {
          const newPositions = [...state.issPositions, position].slice(-15);
          return { issPositions: newPositions };
        }),

      addISSSpeed: (speedData) =>
        set((state) => {
          const newSpeeds = [...state.issSpeeds, speedData].slice(-30);
          return { issSpeeds: newSpeeds };
        }),

      setAstronauts: (data) =>
        set({ astronauts: data.people || [], astronautsCount: data.number || 0 }),

      setCurrentLocationName: (name) => set({ currentLocationName: name }),

      newsArticles: [],
      newsLastFetched: null,
      setNewsArticles: (articles) =>
        set({ newsArticles: articles, newsLastFetched: Date.now() }),

      chatHistory: [],
      addChatMessage: (message) =>
        set((state) => {
          const newHistory = [...state.chatHistory, message].slice(-30);
          return { chatHistory: newHistory };
        }),
      clearChat: () => set({ chatHistory: [] }),
    }),
    {
      name: 'dashboard-storage',
      partialize: (state) => ({
        theme: state.theme,
        chatHistory: state.chatHistory,
        newsArticles: state.newsArticles,
        newsLastFetched: state.newsLastFetched,
      }),
    }
  )
);
