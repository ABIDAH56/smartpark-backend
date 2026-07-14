import { Response } from 'express';
import {
  getPaymentDetailService,
  paymentSuccessService,
  paymentFailedService,
} from '../services/payment.service';
import { sendSuccess, sendError } from '../utils/response';
import { AuthRequest } from '../types';

export const getPaymentDetail = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const bookingId = String(req.params.bookingId);

    const payment = await getPaymentDetailService(
      req.user!.userId,
      bookingId
    );

    sendSuccess(
      res,
      'Detail pembayaran berhasil diambil',
      payment
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Gagal mengambil detail pembayaran';

    sendError(res, message, 404);
  }
};

export const paymentSuccess = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const bookingId = String(req.params.bookingId);

    const booking = await paymentSuccessService(
      req.user!.userId,
      bookingId
    );

    sendSuccess(
      res,
      'Pembayaran berhasil dikonfirmasi',
      booking
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Gagal konfirmasi pembayaran';

    sendError(res, message, 400);
  }
};

export const paymentFailed = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const bookingId = String(req.params.bookingId);
    const { reason } = req.body;

    await paymentFailedService(
      req.user!.userId,
      bookingId,
      reason
    );

    sendSuccess(
      res,
      'Status pembayaran gagal dicatat'
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Gagal mencatat pembayaran gagal';

    sendError(res, message, 400);
  }
};