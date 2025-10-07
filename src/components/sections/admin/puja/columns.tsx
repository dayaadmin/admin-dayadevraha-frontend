// src/components/sections/admin/puja/columns.tsx
'use client';

import { ColumnDef } from '@tanstack/react-table';
import type { PujaOrder } from '@/types/puja';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { PujaRowActions } from './row-actions';

const spaced = (s: string) => s.replace(/([a-z])([A-Z])/g, '$1 $2');

// Restrict to Badge's actual variants
type BadgeVariant = 'default' | 'destructive' | 'outline' | 'secondary';

const statusVariant: Record<PujaOrder['status'], BadgeVariant> = {
  AwaitingPayment: 'outline',
  SuccessfulPayment: 'secondary',
  DateConfirmed: 'secondary',
  Completed: 'default',
  Failed: 'destructive',
  Cancelled: 'destructive',
};

export const pujaColumns: ColumnDef<PujaOrder>[] = [
  {
    accessorKey: 'orderId',
    header: 'Order ID',
    cell: ({ row }) => (
      <span className="font-mono text-xs">{row.original.orderId}</span>
    ),
  },
  {
    id: 'customerName',
    header: 'Name',
    accessorFn: (row) => row.customer.name,
  },
  {
    id: 'customerEmail',
    header: 'Email',
    accessorFn: (row) => row.customer.email,
    cell: ({ row }) => {
      const email = row.original.customer.email;
      return (
        <a className="underline underline-offset-2" href={`mailto:${email}`}>
          {email}
        </a>
      );
    },
  },
  {
    id: 'customerPhone',
    header: 'Phone',
    accessorFn: (row) => row.customer.phone,
  },
  {
    accessorKey: 'amount',
    header: 'Amount',
    cell: ({ row }) => <>₹{row.original.amount.toLocaleString('en-IN')}</>,
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => (
      <Badge variant={statusVariant[row.original.status]}>
        {spaced(row.original.status)}
      </Badge>
    ),
  },
  {
    id: 'preferredDate',
    header: 'Preferred Date',
    accessorFn: (row) => row.pujaDetails.preferredDate,
    cell: ({ row }) =>
      row.original.pujaDetails.preferredDate ? (
        format(new Date(row.original.pujaDetails.preferredDate), 'dd MMM yyyy')
      ) : (
        <span className="text-muted-foreground">Earliest</span>
      ),
  },
  {
    id: 'scheduledDate',
    header: 'Scheduled Date',
    accessorFn: (row) => row.scheduledDate,
    cell: ({ row }) =>
      row.original.scheduledDate ? (
        format(new Date(row.original.scheduledDate), 'dd MMM yyyy')
      ) : (
        <span className="text-muted-foreground">—</span>
      ),
  },
  {
    accessorKey: 'createdAt',
    header: 'Created',
    cell: ({ row }) =>
      format(new Date(row.original.createdAt), 'dd MMM yyyy, HH:mm'),
  },
  {
    id: 'actions',
    header: '',
    cell: ({ row }) => <PujaRowActions order={row.original} />,
  },
];
