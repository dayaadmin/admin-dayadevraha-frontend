'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useQuery } from '@tanstack/react-query';
import { useCowStore } from '@/store/cowStore';
import { useAdminStore } from '@/store/adminStore';
import { useParams } from 'next/navigation';
import { Link } from '@/i18n/routing';
import { Users, Leaf } from 'lucide-react';
import CowCard from '@/components/utils/cow-card';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from '@/components/ui/pagination';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';

function getGreeting(t: (key: string) => string) {
  const hour = new Date().getHours();
  if (hour < 12) return t('AdminDashboardPage.greeting.morning');
  if (hour < 18) return t('AdminDashboardPage.greeting.afternoon');
  return t('AdminDashboardPage.greeting.evening');
}

const AdminDashboardPage: React.FC = () => {
  const t = useTranslations();
  const params = useParams();
  const locale = params.locale || 'en';
  const admin = useAdminStore((state) => state.admin);
  const fetchCows = useCowStore((state) => state.fetchCows);

  const isMobile = useIsMobile();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const {
    data: cowsData,
    isLoading: cowsLoading,
    error: cowsError,
  } = useQuery({
    queryKey: ['cows'],
    queryFn: async () => {
      await fetchCows();
      return useCowStore.getState().cows;
    },
    staleTime: 300000,
    refetchOnWindowFocus: false,
  });

  // Pagination state for cows
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;
  const totalPages = cowsData ? Math.ceil(cowsData.length / pageSize) : 0;
  const paginatedCows = useMemo(() => {
    if (!cowsData) return [];
    const start = (currentPage - 1) * pageSize;
    return cowsData.slice(start, start + pageSize);
  }, [cowsData, currentPage]);

  const handlePageClick = (page: number) => {
    setCurrentPage(page);
  };

  const handlePrevious = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  };

  const handleNext = () => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  };

  // Smart pagination items
  const paginationItems = useMemo(() => {
    const items: (number | 'ellipsis')[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        items.push(i);
      }
    } else {
      if (currentPage <= 4) {
        for (let i = 1; i <= 5; i++) {
          items.push(i);
        }
        items.push('ellipsis');
        items.push(totalPages);
      } else if (currentPage >= totalPages - 3) {
        items.push(1);
        items.push('ellipsis');
        for (let i = totalPages - 4; i <= totalPages; i++) {
          items.push(i);
        }
      } else {
        items.push(1);
        items.push('ellipsis');
        items.push(currentPage - 1);
        items.push(currentPage);
        items.push(currentPage + 1);
        items.push('ellipsis');
        items.push(totalPages);
      }
    }
    return items;
  }, [totalPages, currentPage]);

  return (
    <div className="text-foreground min-h-screen md:mt-8">
      <main className="mx-auto max-w-7xl px-6 lg:px-8">
        <div
          className={cn(
            'fixed top-0 left-0 z-50 mb-4 w-full px-0 pt-0 sm:static md:px-2 md:pt-6',
          )}
        >
          <div
            className={cn(
              'flex w-full items-center justify-between px-6 py-2 md:px-0',
              isScrolled && 'rounded-2xl bg-black text-white sm:bg-white',
            )}
          >
            {isMobile ? (
              <div className="flex items-center">
                <SidebarTrigger className="sm:hidden" />
              </div>
            ) : (
              <div className="flex items-center">
                <SidebarTrigger className="sm:hidden" />
              </div>
            )}

            {isMobile ? (
              <div className="flex w-full items-center justify-end sm:items-start sm:justify-start">
                <Breadcrumb>
                  <BreadcrumbList
                    className={cn(isScrolled && 'text-white sm:text-black')}
                  >
                    <BreadcrumbItem>
                      <BreadcrumbLink href={`/${locale}`}>
                        {t('breadcrumb.home')}
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator
                      className={cn(isScrolled && 'text-white sm:text-black')}
                    />
                    <BreadcrumbItem>
                      <BreadcrumbPage
                        className={cn(isScrolled && 'text-white sm:text-black')}
                      >
                        {t('breadcrumb.dashboard')}
                      </BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </div>
            ) : (
              <div className="flex w-full items-center justify-end sm:items-start sm:justify-start">
                <Breadcrumb>
                  <BreadcrumbList
                    className={cn(isScrolled && 'text-white sm:text-black')}
                  >
                    <BreadcrumbItem>
                      <BreadcrumbLink href={`/${locale}`}>
                        {t('breadcrumb.home')}
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator
                      className={cn(isScrolled && 'text-white sm:text-black')}
                    />
                    <BreadcrumbItem>
                      <BreadcrumbPage
                        className={cn(isScrolled && 'text-white sm:text-black')}
                      >
                        {t('breadcrumb.dashboard')}
                      </BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </div>
            )}
          </div>
        </div>

        <div className="mt-16 mb-6">
          {admin && (
            <h1 className="text-3xl font-bold text-black">
              {getGreeting(t)},{' '}
              {admin?.name?.split(' ')[0] || t('AdminDashboardPage.user')}
            </h1>
          )}
        </div>

        <div className="mb-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Link href={`/dashboard/cows`}>
            <div className="bg-primary text-primary-foreground hover:bg-primary-dark flex cursor-pointer items-center justify-between rounded-lg p-6 shadow transition">
              <div>
                <h2 className="text-xl font-semibold">Manage Cows</h2>
                <p className="text-sm opacity-90">
                  Manage all registered cows.
                </p>
              </div>
              <Leaf className="h-10 w-10 text-white" />
            </div>
          </Link>
          <Link href={`/dashboard/users`}>
            <div className="bg-primary text-primary-foreground hover:bg-primary-dark flex cursor-pointer items-center justify-between rounded-lg p-6 shadow transition">
              <div>
                <h2 className="text-xl font-semibold">Manage Users</h2>
                <p className="text-sm opacity-90">
                  View and manage user accounts.
                </p>
              </div>
              <Users className="h-10 w-10 text-white" />
            </div>
          </Link>
        </div>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold">
            {t('AdminDashboardPage.cows')}
          </h2>
          {cowsLoading ? (
            <p>{t('AdminDashboardPage.loadingCows')}</p>
          ) : cowsError ? (
            <p className="text-red-500">
              {t('AdminDashboardPage.errorLoadingCows')}
            </p>
          ) : cowsData && cowsData.length > 0 ? (
            <>
              <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {paginatedCows.map((cow: any) => (
                  <CowCard
                    key={cow._id}
                    cow={cow}
                    link={`/dashboard/cows/${cow._id}`}
                  />
                ))}
              </div>
              {totalPages > 1 && (
                <nav className="my-8">
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious onClick={handlePrevious} />
                      </PaginationItem>
                      {paginationItems.map((item, index) =>
                        item === 'ellipsis' ? (
                          <PaginationItem key={`ellipsis-${index}`}>
                            <PaginationEllipsis />
                          </PaginationItem>
                        ) : (
                          <PaginationItem key={`page-${item}`}>
                            <PaginationLink
                              isActive={currentPage === item}
                              onClick={() => handlePageClick(item)}
                            >
                              {item}
                            </PaginationLink>
                          </PaginationItem>
                        ),
                      )}
                      <PaginationItem>
                        <PaginationNext onClick={handleNext} />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </nav>
              )}
            </>
          ) : (
            <p className="mt-4">{t('AdminDashboardPage.noCowsAvailable')}</p>
          )}
        </section>
      </main>
    </div>
  );
};

export default AdminDashboardPage;
