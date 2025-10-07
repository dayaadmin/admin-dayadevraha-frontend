// src/types/puja.ts
export type PujaOrderStatus =
  | 'AwaitingPayment'
  | 'SuccessfulPayment'
  | 'DateConfirmed'
  | 'Completed'
  | 'Failed'
  | 'Cancelled';

export type PujaOrder = {
  _id: string;
  orderId: string;
  paymentId?: string;
  status: PujaOrderStatus;
  amount: number;
  currency: 'INR';
  customer: { name: string; email: string; phone: string };
  pujaDetails: {
    gotra: string;
    sankalpam: string;
    preferredDate?: string;
    namesToInclude?: string;
    additionalNotes?: string;
  };
  scheduledDate?: string; // set when DateConfirmed
  createdAt: string;
  updatedAt: string;
};
