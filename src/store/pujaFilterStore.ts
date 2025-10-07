// src/store/pujaFilterStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type PujaStatus =
  | 'AwaitingPayment'
  | 'SuccessfulPayment'
  | 'DateConfirmed'
  | 'Completed'
  | 'Failed'
  | 'Cancelled'
  | 'all';

export type DateFieldFilter = 'order' | 'confirmed';

type PujaFilters = {
  q: string;
  status: PujaStatus;
  fromDate: string; // YYYY-MM-DD
  toDate: string; // YYYY-MM-DD
  dateField: DateFieldFilter;
};

interface PujaFilterStore {
  filters: PujaFilters;
  page: number;
  limit: number;
  setFilters: (filters: Partial<PujaFilters>) => void;
  setPage: (page: number) => void;
  resetFilters: () => void;
}

// Initial filter state
const initialFilters: PujaFilters = {
  q: '',
  status: 'all',
  fromDate: '',
  toDate: '',
  dateField: 'order', // default filter by order date (createdAt)
};

export const usePujaFilterStore = create<PujaFilterStore>()(
  persist(
    (set) => ({
      filters: initialFilters,
      page: 1,
      limit: 20,
      setFilters: (filters) =>
        set((state) => ({
          filters: { ...state.filters, ...filters },
          page: 1, // reset page on filter change
        })),
      setPage: (page) => set({ page }),
      resetFilters: () =>
        set({
          filters: initialFilters,
          page: 1,
        }),
    }),
    {
      name: 'puja-filters-storage',
      version: 1,
      partialize: (state) => ({
        filters: state.filters,
        page: state.page,
        limit: state.limit,
      }),
      migrate: async (persistedState) => persistedState,
    },
  ),
);
