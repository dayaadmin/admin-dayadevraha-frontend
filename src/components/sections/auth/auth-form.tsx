'use client';

import { useState, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useRouter, useParams } from 'next/navigation';
import { useAdminStore } from '@/store/adminStore';

import LoginForm, { LoginFormData } from './login-form';
import OtpForm from './otp-form';
import AuthGreeting from './authenticated-greeting';

const backgrounds = [
  { image: '/assets/auth/floral-bg-1.jpeg', modalColor: 'bg-[#c45a86]' },
  { image: '/assets/auth/floral-bg-2.jpeg', modalColor: 'bg-[#587438]' },
  { image: '/assets/auth/floral-bg-3.jpeg', modalColor: 'bg-[#938c00]' },
  { image: '/assets/auth/floral-bg-4.jpeg', modalColor: 'bg-[#df8c86]' },
];

export default function AuthForm() {
  const router = useRouter();
  const params = useParams();
  const locale = params.locale || 'en';

  const [selectedBackground, setSelectedBackground] = useState<
    (typeof backgrounds)[0] | null
  >(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [otpRequired, setOtpRequired] = useState(false);

  const { admin, isCheckingAuth, login, verifyOTP, checkAuth } =
    useAdminStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    const index = Math.floor(Math.random() * backgrounds.length);
    setSelectedBackground(backgrounds[index]);
  }, []);

  const loginMutation = useMutation({
    mutationFn: (data: LoginFormData) => login(data.email, data.password),
    onSuccess: (result) => {
      if (result.twoFactorRequired) setOtpRequired(true);
      else router.push(`/${locale}/dashboard`);
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Login failed.';
      setLocalError(message);
    },
  });

  const verifyMutation = useMutation({
    mutationFn: (otp: string) => verifyOTP(otp),
    onSuccess: () => router.push(`/${locale}/dashboard`),
  });

  if (!selectedBackground) return null;

  if (isCheckingAuth) {
    return (
      <div
        className="flex min-h-screen items-center justify-center bg-cover bg-center"
        style={{ backgroundImage: `url(${selectedBackground.image})` }}
      >
        <p className="text-xl text-white">Loading...</p>
      </div>
    );
  }

  if (admin) {
    return (
      <AuthGreeting
        backgroundImage={selectedBackground.image}
        modalColor={selectedBackground.modalColor}
      />
    );
  }

  return (
    <div
      className="flex min-h-screen items-center justify-center bg-cover bg-center"
      style={{ backgroundImage: `url(${selectedBackground.image})` }}
    >
      <div
        className={`w-full max-w-md space-y-6 rounded-lg p-8 shadow ${selectedBackground.modalColor}`}
      >
        <h1 className="text-center text-3xl font-semibold text-black">
          Admin Login
        </h1>

        {!otpRequired ? (
          <LoginForm
            onSubmit={(data) => {
              setLocalError(null);
              loginMutation.mutate(data);
            }}
            isLoading={loginMutation.isPending}
            errorMessage={localError ?? undefined}
          />
        ) : (
          <OtpForm
            onSubmit={(otp) => verifyMutation.mutate(otp)}
            isLoading={verifyMutation.isPending}
            errorMessage={
              verifyMutation.error
                ? verifyMutation.error instanceof Error
                  ? verifyMutation.error.message
                  : 'OTP verification failed'
                : undefined
            }
          />
        )}
      </div>
    </div>
  );
}
