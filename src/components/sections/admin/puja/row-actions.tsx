// src/components/admin/puja/row-actions.tsx
'use client';

import * as React from 'react';
import { format, isBefore, startOfDay } from 'date-fns';
import type { PujaOrder } from '@/types/puja';

import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

import {
  adminConfirmPujaDate,
  adminUpdatePujaStatus,
} from '@/lib/api/admin/puja';

import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from '@/components/ui/popover';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter as AlertDialogFooter_,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';
import {
  Calendar as CalendarIcon,
  Loader2,
  Phone,
  Mail,
  X,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

type Props = { order: PujaOrder };

const statusColor: Record<
  string,
  React.ComponentProps<typeof Badge>['variant']
> = {
  Pending: 'secondary',
  Scheduled: 'default',
  Completed: 'default',
  Cancelled: 'destructive',
};

export function PujaRowActions({ order }: Props) {
  const [open, setOpen] = React.useState(false);

  const initialDate = order.scheduledDate
    ? new Date(order.scheduledDate)
    : undefined;
  const [approvedDate, setApprovedDate] = React.useState<Date | undefined>(
    initialDate,
  );
  const [busy, setBusy] = React.useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = React.useState(false);

  const createdAt = new Date(order.createdAt);
  const approvedDateStr = approvedDate
    ? format(approvedDate, 'yyyy-MM-dd')
    : '';

  async function approveDate() {
    try {
      if (!approvedDate) return toast.error('Select a date first');
      if (isBefore(startOfDay(approvedDate), startOfDay(new Date()))) {
        return toast.error('Approved date cannot be in the past');
      }
      setBusy(true);
      await adminConfirmPujaDate(order._id, {
        confirmedDate: approvedDate.toISOString(),
      });
      toast.success('Approved date saved');
      setOpen(false);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Failed to approve date');
    } finally {
      setBusy(false);
    }
  }

  async function setStatusCompleted() {
    try {
      setBusy(true);
      await adminUpdatePujaStatus(order._id, { status: 'Completed' });
      toast.success('Status set to Completed');
      setOpen(false);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Failed to update status');
    } finally {
      setBusy(false);
    }
  }

  async function setStatusCancelled() {
    try {
      setBusy(true);
      await adminUpdatePujaStatus(order._id, { status: 'Cancelled' });
      toast.success('Status set to Cancelled');
      setOpen(false);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Failed to update status');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        Manage
      </Button>

      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent className="h-screen overflow-y-visible">
          {/* Sticky Header with X icon and Quick Actions */}
          <DrawerHeader className="bg-background/95 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50 backdrop-blur">
            <div className="flex items-start justify-between">
              <div className="min-w-0">
                <DrawerTitle className="flex flex-wrap items-center gap-2">
                  <span className="truncate">Order {order.orderId}</span>
                  <Badge variant={statusColor[order.status] ?? 'secondary'}>
                    {order.status}
                  </Badge>
                </DrawerTitle>
                <p className="text-muted-foreground mt-0.5 text-sm">
                  Created {format(createdAt, 'dd MMM yyyy, HH:mm')}
                </p>
              </div>

              {/* X icon close (icon-only) */}
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close"
                onClick={() => setOpen(false)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Quick Status toolbar — stays visible; no scrolling needed */}
            <div className="mt-3 flex w-full flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={setStatusCompleted}
              >
                <CheckCircle2 className="mr-1.5 h-4 w-4" />
                Mark Completed
              </Button>

              <AlertDialog
                open={cancelDialogOpen}
                onOpenChange={setCancelDialogOpen}
              >
                <AlertDialogTrigger asChild>
                  <Button size="sm" variant="destructive" disabled={busy}>
                    <XCircle className="mr-1.5 h-4 w-4" />
                    Cancel
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Cancel this order?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will set the status to{' '}
                      <span className="font-medium">Cancelled</span>.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter_>
                    <AlertDialogCancel>Back</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => {
                        setCancelDialogOpen(false);
                        void setStatusCancelled();
                      }}
                    >
                      Confirm Cancel
                    </AlertDialogAction>
                  </AlertDialogFooter_>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </DrawerHeader>

          {/* Content */}
          <div className="px-4 pb-6">
            {/* Info blocks: make everything w-full and tighter spacing */}
            <div className="mt-4 grid w-full gap-4 md:grid-cols-2">
              <div className="w-full rounded-xl border p-4">
                <div className="text-muted-foreground text-xs">Customer</div>
                <div className="mt-1 font-medium break-words">
                  {order.customer.name}
                </div>
                <div className="mt-2 flex items-center gap-2 text-sm break-all">
                  <Mail className="h-4 w-4 shrink-0" />
                  <a
                    className="underline-offset-2 hover:underline"
                    href={`mailto:${order.customer.email}`}
                  >
                    {order.customer.email}
                  </a>
                </div>
                <div className="mt-1 flex items-center gap-2 text-sm break-all">
                  <Phone className="h-4 w-4 shrink-0" />
                  <a
                    className="underline-offset-2 hover:underline"
                    href={`tel:${order.customer.phone}`}
                  >
                    {order.customer.phone}
                  </a>
                </div>
              </div>

              <div className="w-full rounded-xl border p-4">
                <div className="text-muted-foreground text-xs">
                  Puja Details
                </div>
                <div className="mt-2 grid grid-cols-1 gap-y-1 text-sm sm:grid-cols-2">
                  <div>
                    <span className="text-muted-foreground">Gotra:</span>{' '}
                    {order.pujaDetails.gotra}
                  </div>
                  <div>
                    <span className="text-muted-foreground">Preferred:</span>{' '}
                    {order.pujaDetails.preferredDate
                      ? format(
                          new Date(order.pujaDetails.preferredDate),
                          'dd MMM yyyy',
                        )
                      : 'Earliest'}
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-muted-foreground">Sankalpam:</span>{' '}
                    {order.pujaDetails.sankalpam}
                  </div>
                  {order.pujaDetails.namesToInclude && (
                    <div className="sm:col-span-2">
                      <span className="text-muted-foreground">Names:</span>{' '}
                      {order.pujaDetails.namesToInclude}
                    </div>
                  )}
                  {order.pujaDetails.additionalNotes && (
                    <div className="sm:col-span-2">
                      <span className="text-muted-foreground">Notes:</span>{' '}
                      {order.pujaDetails.additionalNotes}
                    </div>
                  )}
                  <div>
                    <span className="text-muted-foreground">Approved:</span>{' '}
                    {approvedDate ? format(approvedDate, 'dd MMM yyyy') : '—'}
                  </div>
                </div>
              </div>
            </div>

            <Separator className="my-5" />

            {/* Approve Date — full-width controls, compact */}
            <section className="w-full rounded-xl border p-4">
              <h4 className="font-semibold">Approve Date</h4>
              <p className="text-muted-foreground mt-1 text-sm">
                Dates in the past are disabled.
              </p>

              <div className="mt-3 grid w-full gap-2 sm:grid-cols-[120px_1fr]">
                <Label htmlFor="approvedDate">Approved Date</Label>

                <div className="flex w-full flex-col gap-2 sm:flex-row">
                  <Popover modal>
                    <PopoverTrigger asChild>
                      <Button
                        id="approvedDate"
                        variant="outline"
                        className={cn(
                          'w-full justify-start text-left font-normal sm:w-[240px]',
                          !approvedDate && 'text-muted-foreground',
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {approvedDate
                          ? format(approvedDate, 'dd MMM yyyy')
                          : 'Pick a date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="z-[60] w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={approvedDate}
                        onSelect={setApprovedDate}
                        initialFocus
                        disabled={(date) =>
                          isBefore(startOfDay(date), startOfDay(new Date()))
                        }
                      />
                    </PopoverContent>
                  </Popover>

                  {/* <Input
                    className="w-full sm:w-[200px]"
                    type="date"
                    value={approvedDateStr}
                    onChange={(e) => {
                      const v = e.target.value;
                      if (!v) return setApprovedDate(undefined);
                      const d = new Date(v + 'T00:00:00');
                      setApprovedDate(isNaN(d.getTime()) ? undefined : d);
                    }}
                  /> */}

                  <div className="flex w-full gap-2 sm:w-auto">
                    <Button
                      className="w-full sm:w-auto"
                      onClick={approveDate}
                      disabled={busy}
                    >
                      {busy ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : null}
                      Save
                    </Button>
                    <Button
                      className="w-full sm:w-auto"
                      variant="outline"
                      disabled={busy}
                      onClick={() => setApprovedDate(undefined)}
                    >
                      Clear
                    </Button>
                  </div>
                </div>
              </div>
            </section>

            {/* (No footer close — we already have the X icon) */}
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}
