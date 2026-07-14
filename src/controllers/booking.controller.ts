import { Response } from 'express';
import {
  createBookingService,
  getActiveBookingService,
  getUpcomingBookingsService,
  getBookingHistoryService,
  getBookingDetailService,
  cancelBookingService,
} from '../services/booking.service';
import { sendSuccess, sendCreated, sendError } from '../utils/response';
import { AuthRequest } from '../types';

export const createBooking = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const booking = await createBookingService(
      req.user!.userId,
      req.body
    );

    sendCreated(res, 'Booking berhasil dibuat', booking);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Gagal membuat booking';

    sendError(res, message, 400);
  }
};

export const getActiveBooking = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const booking = await getActiveBookingService(
      req.user!.userId
    );

    sendSuccess(
      res,
      'Active booking berhasil diambil',
      booking
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Gagal mengambil active booking';

    sendError(res, message, 400);
  }
};

export const getUpcomingBookings = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const bookings = await getUpcomingBookingsService(
      req.user!.userId
    );

    sendSuccess(
      res,
      'Upcoming bookings berhasil diambil',
      bookings
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Gagal mengambil upcoming bookings';

    sendError(res, message, 400);
  }
};

export const getBookingHistory = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const bookings = await getBookingHistoryService(
      req.user!.userId
    );

    sendSuccess(
      res,
      'Riwayat booking berhasil diambil',
      bookings
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Gagal mengambil riwayat booking';

    sendError(res, message, 400);
  }
};

export const getBookingDetail = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const bookingId = String(req.params.id);

    const booking = await getBookingDetailService(
      req.user!.userId,
      bookingId
    );

    sendSuccess(
      res,
      'Detail booking berhasil diambil',
      booking
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Gagal mengambil detail booking';

    sendError(res, message, 404);
  }
};

export const cancelBooking = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const bookingId = String(req.params.id);

    await cancelBookingService(
      req.user!.userId,
      bookingId,
      req.body
    );

    sendSuccess(
      res,
      'Booking berhasil dibatalkan'
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Gagal membatalkan booking';

    sendError(res, message, 400);
  }
};