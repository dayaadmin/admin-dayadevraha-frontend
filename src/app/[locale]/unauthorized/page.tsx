// /app/[locale]/unauthorized/page.tsx

'use client';

import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export default function UnauthorizedPage() {
  const router = useRouter();

  return (
    <div className="bg-background flex min-h-screen flex-col items-center justify-center px-4">
      <h1 className="mb-4 text-3xl font-semibold">Access Denied</h1>
      <p className="text-muted-foreground mb-6">
        You do not have permission to access this page.
      </p>
      <Button onClick={() => router.push('/')}>Go to Login</Button>
    </div>
  );
}
