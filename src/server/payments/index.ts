import { getEnv } from '@/lib/env';
import { getPaymentProvider as getMockPaymentProvider } from './mock-provider';
import { RazorpayPaymentProvider } from './razorpay-provider';
import type { PaymentProvider } from './provider';

export function getConfiguredPaymentProvider(): PaymentProvider {
  const providerName = getEnv().PAYMENT_PROVIDER;
  if (providerName === 'razorpay') {
    return new RazorpayPaymentProvider();
  }
  if (providerName === 'cashfree') {
    throw new Error('Cashfree payment provider adapter is not configured yet.');
  }
  return getMockPaymentProvider();
}
