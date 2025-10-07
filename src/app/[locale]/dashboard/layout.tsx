'use client';

import ProtectedRoute from '@/components/utils/auth-provider';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import VerticalSidebar from '@/components/ui/sidebar/sidebar';
import { cn } from '@/lib/utils';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <SidebarProvider>
        <VerticalSidebar
          heading="Admin Dashboard"
          headingLink={`/dashboard`}
          links={[
            { href: `/dashboard/users`, label: 'Users' },
            { href: `/dashboard/cows`, label: 'Cows' },
            { href: `/dashboard/puja`, label: 'Cow Puja' },
            { href: `/dashboard/email`, label: 'Send Email' },
          ]}
        />
        <SidebarInset>
          <div className={cn('pt-4 pl-0 sm:pt-0 sm:pl-64')}>{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </ProtectedRoute>
  );
}
