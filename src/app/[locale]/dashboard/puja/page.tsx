// src/app/admin/puja/page.tsx
'use client';

import * as React from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { toast } from 'sonner';
import { DataTable } from '@/components/sections/admin/puja/data-table';
import { pujaColumns } from '@/components/sections/admin/puja/columns';
import { adminListPujaOrders } from '@/lib/api/admin/puja';
import type { PujaOrder } from '@/types/puja';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { usePujaFilterStore } from '@/store/pujaFilterStore';

type OrdersResp = {
  data: PujaOrder[];
  total: number;
  page: number;
  limit: number;
  totalAmount: number; // backend rollup across the filtered scope
};

export default function AdminPujaOrdersPage() {
  const { filters, page, limit, setFilters, setPage, resetFilters } =
    usePujaFilterStore();

  const query = useQuery<OrdersResp>({
    queryKey: [
      'admin-puja-orders',
      filters.q || '',
      filters.status,
      filters.fromDate || '',
      filters.toDate || '',
      filters.dateField,
      page,
      limit,
    ],
    queryFn: async () => {
      try {
        return await adminListPujaOrders({
          q: filters.q || undefined,
          status: filters.status !== 'all' ? filters.status : undefined,
          fromDate: filters.fromDate || undefined,
          toDate: filters.toDate || undefined,
          dateField: filters.dateField, // 'order' | 'confirmed'
          page,
          limit,
        });
      } catch (e: any) {
        toast.error(e?.message || 'Failed to fetch orders');
        throw e;
      }
    },
    placeholderData: keepPreviousData,
    // Optional UX tuning:
    // gcTime: 5 * 60 * 1000,
    // staleTime: 30 * 1000,
    // refetchOnWindowFocus: false,
  });

  const rows = query.data?.data ?? [];
  const total = query.data?.total ?? 0;
  const totalAmount = query.data?.totalAmount ?? 0;

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-6 py-8">
      <h1 className="text-2xl font-semibold">Cow Puja Orders</h1>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Filters</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-end gap-4">
          {/* Status */}
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground text-sm">Status</span>
            <Select
              value={filters.status}
              onValueChange={(v) => {
                setFilters({ status: v as any });
              }}
            >
              <SelectTrigger className="w-[220px]">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                {[
                  'AwaitingPayment',
                  'SuccessfulPayment',
                  'DateConfirmed',
                  'Completed',
                  'Failed',
                  'Cancelled',
                ].map((s) => (
                  <SelectItem key={s} value={s}>
                    {s.replace(/([a-z])([A-Z])/g, '$1 $2')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date range */}
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground text-sm">Date range</span>
            <Input
              type="date"
              className="w-[170px]"
              value={filters.fromDate}
              onChange={(e) => setFilters({ fromDate: e.target.value })}
            />
            <span className="text-muted-foreground text-sm">to</span>
            <Input
              type="date"
              className="w-[170px]"
              value={filters.toDate}
              onChange={(e) => setFilters({ toDate: e.target.value })}
            />
          </div>

          {/* Date field toggle */}
          <div className="flex items-center gap-2">
            <Checkbox
              id="useConfirmedDate"
              checked={filters.dateField === 'confirmed'}
              onCheckedChange={(checked) =>
                setFilters({ dateField: checked ? 'confirmed' : 'order' })
              }
            />
            <label htmlFor="useConfirmedDate" className="text-sm leading-none">
              Filter by Confirmed Date
            </label>
          </div>

          {/* Global search (q) */}
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground text-sm">Search</span>
            <Input
              placeholder="Order ID / Name / Email / Phone"
              className="w-[260px]"
              value={filters.q}
              onChange={(e) => setFilters({ q: e.target.value })}
            />
          </div>

          {/* Reset */}
          <div className="ml-auto flex items-center gap-3">
            <div className="rounded-md border px-3 py-2 text-sm">
              <span className="text-muted-foreground mr-2">Total Amount</span>
              <span className="font-medium">
                ₹{(totalAmount ?? 0).toLocaleString('en-IN')}
              </span>
            </div>
            <Button variant="outline" onClick={resetFilters}>
              Reset Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      <DataTable
        columns={pujaColumns}
        data={rows}
        globalFilter={filters.q}
        onGlobalFilterChange={(v) => setFilters({ q: v })}
        loading={query.isLoading}
        total={total}
        page={page}
        pageSize={limit}
        onPageChange={setPage}
      />
    </main>
  );
}
