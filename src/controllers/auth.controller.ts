import { Request, Response } from 'express';
import {
  registerService,
  loginService,
  logoutService,
  refreshTokenService,
  changePasswordService,
} from '../services/auth.service';
import {
  sendSuccess,
  sendCreated,
  sendError,
} from '../utils/response';
import { AuthRequest } from '../types';

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await registerService(req.body);
    sendCreated(res, 'Registrasi berhasil', result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Registrasi gagal';
    sendError(res, message, 400);
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await loginService(req.body);
    sendSuccess(res, 'Login berhasil', result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Login gagal';
    sendError(res, message, 401);
  }
};

export const logout = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await logoutService(req.user!.userId);
    sendSuccess(res, 'Logout berhasil');
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Logout gagal';
    sendError(res, message, 400);
  }
};

export const refreshToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      sendError(res, 'Refresh token wajib diisi', 400);
      return;
    }

    const tokens = await refreshTokenService(refreshToken);
    sendSuccess(res, 'Token berhasil diperbarui', tokens);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Refresh token gagal';
    sendError(res, message, 401);
  }
};

export const changePassword = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    await changePasswordService(req.user!.userId, req.body);
    sendSuccess(res, 'Password berhasil diubah');
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Ubah password gagal';
    sendError(res, message, 400);
  }
};