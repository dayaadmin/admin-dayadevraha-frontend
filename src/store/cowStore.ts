import { create } from 'zustand';
import apiClient from '@/apiClient';
import { toast } from 'sonner';

export interface Cow {
  _id: string;
  cowId: number; // Unique 7-digit cow ID
  name: string;
  photos?: string[];
  description: string;
  calf: boolean;
  gender?: 'Male' | 'Female'; // Gender is optional when calf is true
  adoptionStatus: boolean;
  totalDonated: number;
  donators: string[]; // Array of User IDs who donated
  specialCare: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface CowState {
  cows: Cow[];
  isLoading: boolean;
  error: string | null;
  fetchCows: (queryParams?: Record<string, any>) => Promise<void>;
  fetchCowById: (id: string) => Promise<Cow | null>;
  createCow: (
    data:
      | (Partial<Cow> & { images?: File[] })
      | (Partial<Cow> & { images?: File[] })[],
  ) => Promise<void>;
  updateCow: (
    id: string,
    data: Partial<Cow> & { images?: File[] },
  ) => Promise<void>;
  deleteCow: (id: string) => Promise<void>;
}

export const useCowStore = create<CowState>((set) => ({
  cows: [],
  isLoading: false,
  error: null,

  fetchCows: async (queryParams = {}) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.get('/cows', { params: queryParams });
      set({ cows: response.data.data, isLoading: false });
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to fetch cows';
      set({ error: errorMsg, isLoading: false });
      toast.error(errorMsg);
      throw err;
    }
  },

  fetchCowById: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.get(`/cows/${id}`);
      set({ isLoading: false });
      return response.data.data;
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to fetch cow';
      set({ error: errorMsg, isLoading: false });
      toast.error(errorMsg);
      throw err;
    }
  },

  createCow: async (
    data:
      | (Partial<Cow> & { images?: File[] })
      | (Partial<Cow> & { images?: File[] })[],
  ) => {
    set({ isLoading: true, error: null });
    try {
      // If data is already a FormData, use it directly.
      if (data instanceof FormData) {
        await apiClient.post('/cows/admin/cows', data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        const formData = new FormData();

        // Check if data is an array (bulk creation) or a single cow object.
        if (Array.isArray(data)) {
          // For bulk creation, for each cow, append its images with a key of the form "images-{index}"
          data.forEach((cow, index) => {
            if (cow.images && cow.images.length > 0) {
              cow.images.forEach((file) => {
                formData.append(`images-${index}`, file);
              });
            }
          });
          // Append the JSON stringified cow data
          formData.append('data', JSON.stringify(data));
        } else {
          // Single cow creation.
          if (data.images && data.images.length > 0) {
            data.images.forEach((file) => {
              formData.append('images', file);
            });
          }
          const { images, ...rest } = data;
          formData.append('data', JSON.stringify(rest));
        }
        await apiClient.post('/cows/admin/cows', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      set({ isLoading: false });
      toast.success('Cow created successfully.');
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to create cow';
      set({ error: errorMsg, isLoading: false });
      toast.error(errorMsg);
      throw err;
    }
  },

  updateCow: async (id: string, data: Partial<Cow> & { images?: File[] }) => {
    set({ isLoading: true, error: null });
    try {
      let payload: Partial<Cow> | FormData = data;
      if (data.images && data.images.length) {
        payload = new FormData();
        data.images.forEach((file) => {
          (payload as FormData).append('images', file);
        });
        const { images, ...rest } = data;
        (payload as FormData).append('data', JSON.stringify(rest));
      }
      await apiClient.put(`/cows/admin/cows/${id}`, payload, {
        headers:
          payload instanceof FormData
            ? { 'Content-Type': 'multipart/form-data' }
            : {},
      });
      set({ isLoading: false });
      toast.success('Cow updated successfully.');
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to update cow';
      set({ error: errorMsg, isLoading: false });
      toast.error(errorMsg);
      throw err;
    }
  },

  deleteCow: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await apiClient.delete(`/cows/admin/cows/${id}`);
      set({ isLoading: false });
      toast.success('Cow deleted successfully.');
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to delete cow';
      set({ error: errorMsg, isLoading: false });
      toast.error(errorMsg);
      throw err;
    }
  },
}));
