'use client';

import React, { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useQuery } from '@tanstack/react-query';
import { useCowFilterStore, type GenderFilter } from '@/store/cowFilterStore';
import { Link } from '@/i18n/routing';
import apiClient from '@/apiClient';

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
import Image from 'next/image';

interface Cow {
  _id: string;
  cowId?: number; // optional numeric cowId from backend
  name: string;
  description?: string;
  gender?: 'Male' | 'Female' | string;
  specialCare?: boolean;
  adoptionStatus?: boolean; // backend uses adoptionStatus
  calf?: boolean;
  photos?: string[]; // array of image URLs
}

type CowFiltersForm = {
  name: string;
  gender: GenderFilter;
  specialCare: boolean;
  adopted: boolean; // UI filter, mapped to adoptionStatus query param
  calf: boolean;
};

interface CowResponse {
  data: Cow[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export default function CowFilters() {
  const filterStore = useCowFilterStore();
  const { page: currentPage, setPage: setCurrentPage } = filterStore;
  const [limit, setLimit] = useState(15);

  const { control, handleSubmit, reset, setValue } = useForm<CowFiltersForm>({
    defaultValues: filterStore.filters,
  });

  useEffect(() => {
    Object.entries(filterStore.filters).forEach(([key, value]) => {
      setValue(key as keyof CowFiltersForm, value as any);
    });
  }, [filterStore.filters, setValue]);

  const onSubmit = (data: CowFiltersForm) => {
    filterStore.setFilters(data);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    reset();
    filterStore.resetFilters();
    setCurrentPage(1);
  };

  const { data, isLoading, error } = useQuery<CowResponse>({
    queryKey: ['cows', filterStore.filters, currentPage, limit],
    queryFn: async () => {
      const query = new URLSearchParams({
        ...Object.entries(filterStore.filters).reduce(
          (acc, [key, val]) => {
            let actualKey = key;

            if (key === 'gender' && val === 'all') return acc;
            if (key === 'adopted') actualKey = 'adoptionStatus';

            if (typeof val === 'boolean') {
              if (val) acc[actualKey] = 'true';
            } else if (typeof val === 'string' && val.trim() !== '') {
              acc[actualKey] = val;
            }

            return acc;
          },
          {} as Record<string, string>,
        ),
        page: String(currentPage),
        limit: String(limit),
      });

      const res = await apiClient.get(`/cows?${query.toString()}`);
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
            name="specialCare"
            control={control}
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
                <label className="text-sm">Special Care</label>
              </div>
            )}
          />

          <Controller
            name="adopted"
            control={control}
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
                <label className="text-sm">Adopted</label>
              </div>
            )}
          />

          <Controller
            name="gender"
            control={control}
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Select
                  onValueChange={(value) => field.onChange(value)}
                  value={field.value || ''}
                >
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Select Gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Genders</SelectItem>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                  </SelectContent>
                </Select>
                <label className="text-sm">Gender</label>
              </div>
            )}
          />

          <Controller
            name="calf"
            control={control}
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
                <label className="text-sm">Calf</label>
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
        <div className="flex justify-end">
          <Link href="/dashboard/cows/create">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Cow
            </Button>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div>Loading...</div>
      ) : error ? (
        <div>Error loading data</div>
      ) : !data?.data?.length ? (
        <div>No cows found</div>
      ) : (
        <>
          <Table>
            <TableCaption>Filtered Cow List</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Photo</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Gender</TableHead>
                <TableHead>Calf</TableHead>
                <TableHead>Adoption Status</TableHead>
                <TableHead>Special Care</TableHead>
                <TableHead>Description</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.data.map((cow) => {
                const firstPhoto = cow.photos?.[0];
                return (
                  <TableRow
                    key={cow._id}
                    className="hover:bg-muted cursor-pointer"
                  >
                    <TableCell>
                      {firstPhoto ? (
                        <Image
                          src={firstPhoto}
                          alt={`${cow.name} photo`}
                          width={56}
                          height={56}
                          className="h-14 w-14 rounded border object-cover"
                        />
                      ) : (
                        <div className="bg-muted/30 h-14 w-14 rounded border" />
                      )}
                    </TableCell>

                    <TableCell className="font-medium">
                      <Link href={`/dashboard/cows/${cow._id}`}>
                        {cow.name}
                        {cow.cowId ? (
                          <span className="text-muted-foreground ml-2 text-xs">
                            #{cow.cowId}
                          </span>
                        ) : null}
                      </Link>
                    </TableCell>

                    <TableCell>{cow.gender ?? '-'}</TableCell>
                    <TableCell>{cow.calf ? 'Yes' : 'No'}</TableCell>
                    <TableCell>
                      {cow.adoptionStatus ? 'Adopted' : 'Available'}
                    </TableCell>
                    <TableCell>{cow.specialCare ? 'Yes' : 'No'}</TableCell>

                    <TableCell className="max-w-[320px]">
                      <span className="line-clamp-2">
                        {cow.description?.trim() || '—'}
                      </span>
                    </TableCell>
                  </TableRow>
                );
              })}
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
