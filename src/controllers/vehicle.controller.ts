import { Response } from 'express';
import {
  getMyVehiclesService,
  createVehicleService,
  updateVehicleService,
  deleteVehicleService,
} from '../services/vehicle.service';
import {
  sendSuccess,
  sendCreated,
  sendError,
} from '../utils/response';
import { AuthRequest } from '../types';

export const getMyVehicles = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = String(req.user?.userId);

    const vehicles = await getMyVehiclesService(userId);

    sendSuccess(res, 'Kendaraan berhasil diambil', vehicles);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Gagal mengambil kendaraan';

    sendError(res, message, 400);
  }
};

export const createVehicle = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = String(req.user?.userId);

    const vehicle = await createVehicleService(
      userId,
      req.body
    );

    sendCreated(
      res,
      'Kendaraan berhasil ditambahkan',
      vehicle
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Gagal menambahkan kendaraan';

    sendError(res, message, 400);
  }
};

export const updateVehicle = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = String(req.user?.userId);
    const vehicleId = String(req.params.id);

    const vehicle = await updateVehicleService(
      userId,
      vehicleId,
      req.body
    );

    sendSuccess(
      res,
      'Kendaraan berhasil diperbarui',
      vehicle
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Gagal memperbarui kendaraan';

    sendError(res, message, 400);
  }
};

export const deleteVehicle = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = String(req.user?.userId);
    const vehicleId = String(req.params.id);

    await deleteVehicleService(
      userId,
      vehicleId
    );

    sendSuccess(res, 'Kendaraan berhasil dihapus');
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Gagal menghapus kendaraan';

    sendError(res, message, 400);
  }
};