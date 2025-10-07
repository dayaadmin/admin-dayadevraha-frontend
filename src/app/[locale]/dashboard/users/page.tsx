'use client';

import React, { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useQuery } from '@tanstack/react-query';
import { useUserFilterStore } from '@/store/userFilterStore';
import apiClient from '@/apiClient';
import { Link } from '@/i18n/routing';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Plus } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationLink,
  PaginationEllipsis,
} from '@/components/ui/pagination';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface User {
  _id: string;
  name?: string;
  email: string;
  isVerified: boolean;
  twoFactorEnabled: boolean;
}

type UserFiltersForm = {
  name: string;
  email: string;
  isVerified: boolean;
  twoFactorEnabled: boolean;
};

interface UserResponse {
  data: User[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export default function UsersPage() {
  const filterStore = useUserFilterStore();
  const { page: currentPage, setPage: setCurrentPage } = filterStore;
  const [limit, setLimit] = useState(15);

  const { control, handleSubmit, reset, setValue } = useForm<UserFiltersForm>({
    defaultValues: filterStore.filters,
  });

  useEffect(() => {
    Object.entries(filterStore.filters).forEach(([key, value]) => {
      setValue(key as keyof UserFiltersForm, value);
    });
  }, [filterStore.filters, setValue]);

  const onSubmit = (data: UserFiltersForm) => {
    filterStore.setFilters(data);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    reset();
    filterStore.resetFilters();
    setCurrentPage(1);
  };

  const { data, isLoading, error } = useQuery<UserResponse>({
    queryKey: ['admin-users', filterStore.filters, currentPage, limit],
    queryFn: async () => {
      const query = new URLSearchParams({
        ...Object.entries(filterStore.filters).reduce(
          (acc, [key, val]) => {
            if (typeof val === 'boolean' && val) acc[key] = 'true';
            else if (val) acc[key] = String(val);
            return acc;
          },
          {} as Record<string, string>,
        ),
        page: String(currentPage),
        limit: String(limit),
      });

      const res = await apiClient.get(`/admin/users?${query.toString()}`);
      return res.data;
    },
  });

  const totalPages = data?.meta?.totalPages ?? 1;

  const getPaginationRange = (
    current: number,
    total: number,
  ): (number | 'ellipsis')[] => {
    const range: (number | 'ellipsis')[] = [];
    const delta = 1;
    const left = Math.max(2, current - delta);
    const right = Math.min(total - 1, current + delta);
    range.push(1);
    if (left > 2) range.push('ellipsis');
    for (let i = left; i <= right; i++) range.push(i);
    if (right < total - 1) range.push('ellipsis');
    if (total > 1) range.push(total);
    return range;
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4">
      <div className="flex items-center justify-between">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-wrap items-center gap-4"
        >
          <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <Input
                placeholder="Search by name"
                className="w-[200px]"
                {...field}
              />
            )}
          />

          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <Input
                placeholder="Search by email"
                className="w-[200px]"
                {...field}
              />
            )}
          />

          <Controller
            name="isVerified"
            control={control}
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
                <label className="text-sm">Verified</label>
              </div>
            )}
          />

          <Controller
            name="twoFactorEnabled"
            control={control}
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
                <label className="text-sm">2FA Enabled</label>
              </div>
            )}
          />

          <Button type="submit">Apply Filters</Button>
          <Button variant="outline" type="button" onClick={clearFilters}>
            Reset
          </Button>

          <Select
            value={String(limit)}
            onValueChange={(v) => {
              setLimit(Number(v));
              setCurrentPage(1);
            }}
          >
            <SelectTrigger className="w-[100px]">
              <SelectValue>{limit.toString()}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="5">5</SelectItem>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="15">15</SelectItem>
              <SelectItem value="20">20</SelectItem>
              <SelectItem value="50">50</SelectItem>
            </SelectContent>
          </Select>
        </form>
        {/* <div className="flex justify-end">
          <Link href="/dashboard/users/create">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create User
            </Button>
          </Link>
        </div> */}
      </div>

      {isLoading ? (
        <div>Loading...</div>
      ) : error ? (
        <div>Error loading users</div>
      ) : !data?.data?.length ? (
        <div>No users found</div>
      ) : (
        <>
          <Table>
            <TableCaption>Filtered User List</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Verified</TableHead>
                <TableHead>2FA</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.data.map((user) => (
                <TableRow
                  key={user._id}
                  className="hover:bg-muted cursor-pointer"
                >
                  <TableCell className="font-medium">
                    {user.name || 'N/A'}
                  </TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.isVerified ? 'Yes' : 'No'}</TableCell>
                  <TableCell>{user.twoFactorEnabled ? 'Yes' : 'No'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {totalPages > 1 && (
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    className={
                      currentPage <= 1 ? 'pointer-events-none opacity-50' : ''
                    }
                  />
                </PaginationItem>
                {getPaginationRange(currentPage, totalPages).map((page, i) => (
                  <PaginationItem key={i}>
                    {page === 'ellipsis' ? (
                      <PaginationEllipsis className="hidden sm:flex" />
                    ) : (
                      <PaginationLink
                        isActive={currentPage === page}
                        onClick={() => setCurrentPage(Number(page))}
                      >
                        {page}
                      </PaginationLink>
                    )}
                  </PaginationItem>
                ))}
                <PaginationItem>
                  <PaginationNext
                    onClick={() =>
                      setCurrentPage(Math.min(totalPages, currentPage + 1))
                    }
                    className={
                      currentPage >= totalPages
                        ? 'pointer-events-none opacity-50'
                        : ''
                    }
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </>
      )}
    </div>
  );
}
