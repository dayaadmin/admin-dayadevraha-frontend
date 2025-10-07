// src/lib/api/admin/puja.ts
import apiClient from '@/apiClient';
import type { PujaOrder, PujaOrderStatus } from '@/types/puja';

export type OrdersResp = {
  data: PujaOrder[];
  total: number;
  page: number;
  limit: number;
  totalAmount: number;
};

type AdminListEnvelope = {
  success: boolean;
  data: {
    data: PujaOrder[]; // backend sends "data"
    total: number;
    page: number;
    limit: number;
    totalAmount?: number; // new from backend; optional for forward/back compat
  };
  message?: string;
};

export type AdminListPujaParams = {
  q?: string;
  status?: Extract<
    PujaOrderStatus,
    | 'AwaitingPayment'
    | 'SuccessfulPayment'
    | 'DateConfirmed'
    | 'Completed'
    | 'Failed'
    | 'Cancelled'
  >;
  fromDate?: string; // YYYY-MM-DD
  toDate?: string; // YYYY-MM-DD
  dateField?: 'order' | 'confirmed';
  page?: number;
  limit?: number;
};

export async function adminListPujaOrders(
  params?: AdminListPujaParams,
): Promise<OrdersResp> {
  const resp = await apiClient.get<AdminListEnvelope>(
    '/admin/cow-puja/orders',
    {
      params: {
        q: params?.q,
        status: params?.status,
        fromDate: params?.fromDate,
        toDate: params?.toDate,
        dateField: params?.dateField,
        page: params?.page,
        limit: params?.limit,
      },
      withCredentials: true,
    },
  );

  const payload = resp.data?.data ?? {
    data: [],
    total: 0,
    page: 1,
    limit: 20,
    totalAmount: 0,
  };

  return {
    data: payload.data,
    total: payload.total,
    page: payload.page,
    limit: payload.limit,
    totalAmount: payload.totalAmount ?? 0,
  };
}

export async function adminConfirmPujaDate(
  orderId: string,
  payload: { confirmedDate: string; adminNotes?: string },
) {
  const { data } = await apiClient.patch(
    `/admin/cow-puja/orders/${orderId}/confirm-date`,
    payload,
    { withCredentials: true },
  );
  return data;
}

export async function adminUpdatePujaStatus(
  orderId: string,
  payload: { status: 'Completed' | 'Cancelled'; reason?: string },
) {
  const { data } = await apiClient.patch(
    `/admin/cow-puja/orders/${orderId}/status`,
    payload,
    { withCredentials: true },
  );
  return data;
}
