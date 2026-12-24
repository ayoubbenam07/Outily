import { create } from "zustand";

interface StoreUiState {
  adFocusActive: boolean;
  setAdFocusActive: (active: boolean) => void;
}

export const useStoreUiStore = create<StoreUiState>((set) => ({
  adFocusActive: false,
  setAdFocusActive: (adFocusActive) => set({ adFocusActive }),
}));
