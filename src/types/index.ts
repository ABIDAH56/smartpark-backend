import { Request } from 'express';

// ── Auth ──────────────────────────────────────────────────────
export interface JwtPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

// ── API Response ──────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: unknown;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ── Booking ───────────────────────────────────────────────────
export interface CreateBookingInput {
  slotId: string;
  vehicleId: string;
  arrivalTime: string;
  durationHours: number;
  paymentMethod: 'QRIS' | 'DANA';
}

export interface BookingFilter {
  userId?: string;
  status?: string;
  page?: number;
  limit?: number;
}