// src/store/userFilterStore.ts

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type UserFilters = {
  name: string;
  email: string;
  isVerified: boolean;
  twoFactorEnabled: boolean;
};

interface UserFilterStore {
  filters: UserFilters;
  page: number;
  setFilters: (filters: UserFilters) => void;
  setPage: (page: number) => void;
  resetFilters: () => void;
}

const initialFilters: UserFilters = {
  name: '',
  email: '',
  isVerified: false,
  twoFactorEnabled: false,
};

export const useUserFilterStore = create<UserFilterStore>()(
  persist(
    (set) => ({
      filters: initialFilters,
      page: 1,
      setFilters: (filters) => set({ filters }),
      setPage: (page) => set({ page }),
      resetFilters: () =>
        set({
          filters: initialFilters,
          page: 1,
        }),
    }),
    {
      name: 'user-filters-storage',
      version: 1,
      partialize: (state) => ({
        filters: state.filters,
        page: state.page,
      }),
    },
  ),
);
