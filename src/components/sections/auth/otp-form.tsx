'use client';

import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import { useState } from 'react';

interface OtpFormProps {
  onSubmit: (otp: string) => void;
  isLoading: boolean;
  errorMessage?: string;
}

export default function OtpForm({
  onSubmit,
  isLoading,
  errorMessage,
}: OtpFormProps) {
  const { control, handleSubmit, setValue } = useForm<{ otp: string }>({
    defaultValues: { otp: '' },
  });
  const [otpValue, setOtpValue] = useState('');

  const handleOtpChange = (value: string) => {
    setOtpValue(value);
    setValue('otp', value);
  };

  return (
    <form
      onSubmit={handleSubmit((data) => onSubmit(data.otp))}
      className="space-y-5"
    >
      <p className="text-center text-sm text-white">
        Enter the 6-digit OTP sent to your email.
      </p>

      <Controller
        name="otp"
        control={control}
        rules={{
          required: 'OTP is required',
          minLength: { value: 6, message: 'OTP must be 6 digits' },
          maxLength: { value: 6, message: 'OTP must be 6 digits' },
          pattern: {
            value: /^[0-9]{6}$/,
            message: 'OTP must contain only numbers',
          },
        }}
        render={({ field, fieldState: { error } }) => (
          <div>
            <div className="flex justify-center">
              <InputOTP
                maxLength={6}
                value={otpValue}
                onChange={handleOtpChange}
              >
                <InputOTPGroup className="flex space-x-1">
                  {[0, 1, 2].map((index) => (
                    <InputOTPSlot
                      key={index}
                      index={index}
                      className="h-12 w-12 rounded-md bg-white text-2xl text-black"
                    />
                  ))}
                </InputOTPGroup>
                <InputOTPSeparator className="text-white" />
                <InputOTPGroup className="flex space-x-1">
                  {[3, 4, 5].map((index) => (
                    <InputOTPSlot
                      key={index}
                      index={index}
                      className="h-12 w-12 rounded-md bg-white text-2xl text-black"
                    />
                  ))}
                </InputOTPGroup>
              </InputOTP>
            </div>

            {error && (
              <p className="text-destructive mt-1 text-center text-sm">
                {error.message}
              </p>
            )}
          </div>
        )}
      />

      <Button type="submit" className="mt-3 w-full" disabled={isLoading}>
        {isLoading ? 'Verifying...' : 'Verify OTP'}
      </Button>

      {errorMessage && (
        <p className="text-destructive text-center text-sm">{errorMessage}</p>
      )}
    </form>
  );
}
