import { create } from 'zustand';

interface UiState {
  paletteOpen: boolean;
  toast: { id: number; text: string } | null;
  setPaletteOpen: (open: boolean) => void;
  showToast: (text: string) => void;
}

export const useUi = create<UiState>((set) => ({
  paletteOpen: false,
  toast: null,
  setPaletteOpen: (paletteOpen) => set({ paletteOpen }),
  showToast: (text) => set({ toast: { id: Date.now(), text } }),
}));
