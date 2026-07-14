import { Response } from 'express';
import {
  getProfileService,
  updateProfileService,
  uploadProfilePhotoService,
} from '../services/user.service';
import {
  sendSuccess,
  sendError,
} from '../utils/response';
import { AuthRequest } from '../types';

export const getProfile = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const user = await getProfileService(req.user!.userId);
    sendSuccess(res, 'Profil berhasil diambil', user);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Gagal mengambil profil';
    sendError(res, message, 400);
  }
};

export const updateProfile = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const user = await updateProfileService(req.user!.userId, req.body);
    sendSuccess(res, 'Profil berhasil diperbarui', user);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Gagal memperbarui profil';
    sendError(res, message, 400);
  }
};

export const uploadProfilePhoto = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.file) {
      sendError(res, 'File foto tidak ditemukan', 400);
      return;
    }

    const user = await uploadProfilePhotoService(
      req.user!.userId,
      req.file.filename
    );
    sendSuccess(res, 'Foto profil berhasil diupload', user);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Gagal upload foto';
    sendError(res, message, 400);
  }
};