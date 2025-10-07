'use client';

import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';

interface AuthGreetingProps {
  modalColor: string;
  backgroundImage: string;
}

export default function AuthGreeting({
  modalColor,
  backgroundImage,
}: AuthGreetingProps) {
  const router = useRouter();
  const params = useParams();
  const locale = params.locale || 'en';

  return (
    <div
      className="flex min-h-screen items-center justify-center bg-cover bg-center"
      style={{ backgroundImage: `url(${backgroundImage})` }}
    >
      <div
        className={`w-full max-w-md space-y-6 rounded-lg p-8 shadow ${modalColor}`}
      >
        <h1 className="text-center text-2xl font-semibold text-white">
          You are already signed in
        </h1>
        <Button
          className="w-full"
          onClick={() => router.push(`/${locale}/dashboard`)}
        >
          Go to Dashboard
        </Button>
      </div>
    </div>
  );
}
