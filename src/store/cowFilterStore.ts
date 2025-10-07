import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Define allowed gender options
export type GenderFilter = 'Male' | 'Female' | 'all';

type CowFilters = {
  name: string;
  gender: GenderFilter; // 'all' = no filter applied
  specialCare: boolean;
  adopted: boolean;
  calf: boolean;
};

interface CowFilterStore {
  filters: CowFilters;
  page: number;
  setFilters: (filters: CowFilters) => void;
  setPage: (page: number) => void;
  resetFilters: () => void;
}

// Initial filter state
const initialFilters: CowFilters = {
  name: '',
  gender: 'all',
  specialCare: false,
  adopted: false,
  calf: false,
};

export const useCowFilterStore = create<CowFilterStore>()(
  persist(
    (set) => ({
      filters: initialFilters,
      page: 1,
      setFilters: (filters) => set({ filters }),
      setPage: (page) => set({ page }),
      resetFilters: () => set({ filters: initialFilters, page: 1 }),
    }),
    {
      name: 'cow-filters-storage',
      version: 1,
      partialize: (state) => ({
        filters: state.filters,
        page: state.page,
      }),
      migrate: async (persistedState) => persistedState,
    },
  ),
);
