// StayBd shared types & constants (demo)
export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  OWNER: 'OWNER',
  GUEST: 'GUEST',
  STAFF: 'STAFF',
} as const;
export type Role = (typeof ROLES)[keyof typeof ROLES];

export const KYC_STATUS = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
} as const;
export type KycStatus = (typeof KYC_STATUS)[keyof typeof KYC_STATUS];

export const BOOKING_STATUS = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  CHECKED_IN: 'CHECKED_IN',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;
export type BookingStatus = (typeof BOOKING_STATUS)[keyof typeof BOOKING_STATUS];

export const COMMISSION_TYPE = {
  PERCENT: 'PERCENT',
  FIXED: 'FIXED',
} as const;
export type CommissionType = (typeof COMMISSION_TYPE)[keyof typeof COMMISSION_TYPE];

export interface BookingQuote {
  nightlyRate: number;
  nights: number;
  subtotal: number;
  discount: number;
  serviceFee: number;
  totalAmount: number;
}

// Commission engine (mirrors production logic; production also enforces min/max price & discount caps)
export function computeBookingQuote(
  basePrice: number,
  nights: number,
  guests: number,
  opts: { discountPct?: number; commissionType?: string; commissionValue?: number } = {},
): BookingQuote {
  const discountPct = Math.min(Math.max(opts.discountPct ?? 0, 0), 20); // cap 20%
  const subtotal = basePrice * nights;
  const discount = Math.round((subtotal * discountPct) / 100);
  const commissionType = opts.commissionType ?? 'PERCENT';
  const commissionValue = opts.commissionValue ?? 10;
  const commissionBase = subtotal - discount;
  const serviceFee =
    commissionType === 'FIXED'
      ? Math.round(commissionValue)
      : Math.round((commissionBase * commissionValue) / 100);
  const totalAmount = commissionBase + serviceFee;
  return { nightlyRate: basePrice, nights, subtotal, discount, serviceFee, totalAmount };
}

export const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? 'http://localhost:5000/api/v1';

export function formatBDT(n: number): string {
  return `৳${n.toLocaleString('en-BD')}`;
}
