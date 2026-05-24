import { create } from "zustand";

interface ObservabilityState {
  selectedMessageId: string | null;
  inspectorOpen: boolean;
  setSelectedMessageId: (id: string | null) => void;
  setInspectorOpen: (open: boolean) => void;
  clearSelection: () => void;
}

export const useObservabilityStore = create<ObservabilityState>((set) => ({
  selectedMessageId: null,
  inspectorOpen: true,

  setSelectedMessageId: (id) => set({ selectedMessageId: id }),
  setInspectorOpen: (open) => set({ inspectorOpen: open }),
  clearSelection: () => set({ selectedMessageId: null }),
}));
