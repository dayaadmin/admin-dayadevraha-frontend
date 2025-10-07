'use client';

import { useEffect } from 'react';
import { useAdminStore } from '@/store/adminStore';
import { useRouter, useParams } from 'next/navigation';
import Loader from '@/components/ui/loader';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const router = useRouter();
  const params = useParams();
  const locale = params.locale || 'en';

  const { admin, isCheckingAuth, checkAuth } = useAdminStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!isCheckingAuth && !admin) {
      router.replace(`/${locale}/unauthorized`);
    }
  }, [isCheckingAuth, admin, router, locale]);

  if (isCheckingAuth || (!admin && typeof window === 'undefined')) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader />
      </div>
    );
  }

  return <>{children}</>;
}
