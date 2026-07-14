import { Router } from 'express';
import {
  getMyVehicles,
  createVehicle,
  updateVehicle,
  deleteVehicle,
} from '../controllers/vehicle.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  createVehicleSchema,
  updateVehicleSchema,
} from '../validators/vehicle.validator';

const router = Router();

router.use(authenticate);

router.get('/',     getMyVehicles);
router.post('/',    validate(createVehicleSchema), createVehicle);
router.put('/:id',  validate(updateVehicleSchema), updateVehicle);
router.delete('/:id', deleteVehicle);

export default router;