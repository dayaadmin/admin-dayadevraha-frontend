import { create } from 'zustand';
import apiClient from '@/apiClient';
import { toast } from 'sonner';

//////////////////////
// Type Definitions //
//////////////////////

export interface Admin {
  id: string;
  email: string;
  name: string;
  twoFactorEnabled?: boolean;
}

interface AdminStoreState {
  admin: Admin | null;
  isLoading: boolean;
  isCheckingAuth: boolean;
  error: string | null;
  pendingAdminEmail: string | null;

  // Computed
  isAuthenticated: boolean;

  // Actions
  login: (
    email: string,
    password: string,
  ) => Promise<{ twoFactorRequired: boolean }>;
  verifyOTP: (otp: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  fetchProfile: () => Promise<void>;
  updateProfile: (
    data: Partial<Admin> & { password?: string },
  ) => Promise<void>;
  deleteAccount: () => Promise<void>;
}

export const useAdminStore = create<AdminStoreState>((set, get) => ({
  admin: null,
  isLoading: false,
  isCheckingAuth: true,
  error: null,
  pendingAdminEmail: null,

  // Computed derived property
  get isAuthenticated() {
    return get().admin !== null;
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const res = await apiClient.post(
        '/admin/auth/login',
        { email, password },
        { withCredentials: true },
      );

      if (res.data.data.twoFactorRequired) {
        set({ pendingAdminEmail: email, isLoading: false });
        return { twoFactorRequired: true };
      }

      set({
        admin: res.data.data,
        pendingAdminEmail: null,
        isLoading: false,
      });
      return { twoFactorRequired: false };
    } catch (err: any) {
      const errorMessage = err?.message || 'Error logging in';
      toast.error(errorMessage);
      set({ error: errorMessage, isLoading: false });
      throw err;
    }
  },

  verifyOTP: async (otp: string) => {
    set({ isLoading: true, error: null });
    try {
      const email = get().pendingAdminEmail;
      if (!email) throw new Error('No email available for OTP verification');

      const res = await apiClient.post(
        '/admin/auth/verify-otp',
        { email, otp },
        { withCredentials: true },
      );

      set({
        admin: res.data.data,
        pendingAdminEmail: null,
        isLoading: false,
      });
    } catch (err: any) {
      const errorMessage = err?.message || 'OTP verification failed';
      toast.error(errorMessage);
      set({ error: errorMessage, isLoading: false });
      throw err;
    }
  },

  logout: async () => {
    set({ isLoading: true, error: null });
    try {
      await apiClient.post('/admin/auth/logout', null, {
        withCredentials: true,
      });
      set({ admin: null, isLoading: false });
    } catch (err: any) {
      const errorMessage = err?.message || 'Error logging out';
      toast.error(errorMessage);
      set({ error: errorMessage, isLoading: false });
      throw err;
    }
  },

  checkAuth: async () => {
    set({ isCheckingAuth: true });
    try {
      const res = await apiClient.get('/admin/auth/validate-token', {
        withCredentials: true,
      });

      // The backend returns { id, email } only - so we populate admin accordingly
      const adminData: Admin = {
        id: res.data.data.id,
        email: res.data.data.email,
        name: '', // name is missing, can be fetched later in fetchProfile
      };

      set({
        admin: adminData,
        isCheckingAuth: false,
      });
    } catch {
      set({
        admin: null,
        isCheckingAuth: false,
      });
    }
  },

  fetchProfile: async () => {
    try {
      const res = await apiClient.get('/admin/auth/profile', {
        withCredentials: true,
      });
      set({ admin: res.data.data });
    } catch {
      toast.error('Failed to fetch profile');
      set({ admin: null });
    }
  },

  updateProfile: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const res = await apiClient.put('/admin/update-profile', data, {
        withCredentials: true,
      });
      set({ admin: res.data.data, isLoading: false });
    } catch (err: any) {
      const errorMessage = err?.message || 'Error updating profile';
      toast.error(errorMessage);
      set({ error: errorMessage, isLoading: false });
      throw err;
    }
  },

  deleteAccount: async () => {
    set({ isLoading: true, error: null });
    try {
      await apiClient.delete('/admin/delete-account', {
        withCredentials: true,
      });
      set({ admin: null, isLoading: false });
    } catch (err: any) {
      const errorMessage = err?.message || 'Error deleting account';
      toast.error(errorMessage);
      set({ error: errorMessage, isLoading: false });
      throw err;
    }
  },
}));
