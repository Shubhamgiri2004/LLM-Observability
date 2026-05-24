import { create } from "zustand";

interface UiState {
  sidebarOpen: boolean;
  logsPanelOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setLogsPanelOpen: (open: boolean) => void;
  toggleLogsPanel: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  sidebarOpen: false,
  logsPanelOpen: false,

  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setLogsPanelOpen: (open) => set({ logsPanelOpen: open }),
  toggleLogsPanel: () => set((s) => ({ logsPanelOpen: !s.logsPanelOpen })),
}));
