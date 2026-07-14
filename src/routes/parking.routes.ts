import { Router } from 'express';
import {
  getAllParkingLocations,
  searchParking,
  getParkingDetail,
  getFloorsByLocation,
  getAvailableSlots,
  getDashboard,
} from '../controllers/parking.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

// Dashboard
router.get('/dashboard', getDashboard);

// Parking locations
router.get('/',              getAllParkingLocations);
router.get('/search',        searchParking);
router.get('/:id',           getParkingDetail);
router.get('/:id/floors',    getFloorsByLocation);

// Slots
router.get('/floors/:floorId/slots', getAvailableSlots);

export default router;