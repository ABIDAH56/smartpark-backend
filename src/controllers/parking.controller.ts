import { Response } from 'express';
import {
  getAllParkingLocationsService,
  searchParkingService,
  getParkingDetailService,
  getFloorsByLocationService,
  getAvailableSlotsService,
  getDashboardService,
} from '../services/parking.service';
import { sendSuccess, sendError } from '../utils/response';
import { AuthRequest } from '../types';

export const getAllParkingLocations = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const locations = await getAllParkingLocationsService();
    sendSuccess(res, 'Lokasi parkir berhasil diambil', locations);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Gagal mengambil lokasi parkir';

    sendError(res, message, 400);
  }
};

export const searchParking = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const query = String(req.query.q || '');

    if (!query.trim()) {
      const locations = await getAllParkingLocationsService();
      sendSuccess(res, 'Lokasi parkir berhasil diambil', locations);
      return;
    }

    const locations = await searchParkingService(query);
    sendSuccess(res, `Hasil pencarian "${query}"`, locations);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Gagal mencari lokasi parkir';

    sendError(res, message, 400);
  }
};

export const getParkingDetail = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const locationId = String(req.params.id);

    const location = await getParkingDetailService(locationId);

    sendSuccess(
      res,
      'Detail lokasi parkir berhasil diambil',
      location
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Gagal mengambil detail parkir';

    sendError(res, message, 404);
  }
};

export const getFloorsByLocation = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const locationId = String(req.params.id);

    const floors = await getFloorsByLocationService(locationId);

    sendSuccess(res, 'Lantai berhasil diambil', floors);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Gagal mengambil lantai';

    sendError(res, message, 400);
  }
};

export const getAvailableSlots = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const floorId = String(req.params.floorId);

    const data = await getAvailableSlotsService(floorId);

    sendSuccess(res, 'Slot berhasil diambil', data);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Gagal mengambil slot';

    sendError(res, message, 400);
  }
};

export const getDashboard = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = String(req.user?.userId);

    const data = await getDashboardService(userId);

    sendSuccess(res, 'Dashboard berhasil diambil', data);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Gagal mengambil dashboard';

    sendError(res, message, 400);
  }
};