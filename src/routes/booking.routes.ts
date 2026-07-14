import { Router } from 'express';
import {
  createBooking,
  getActiveBooking,
  getUpcomingBookings,
  getBookingHistory,
  getBookingDetail,
  cancelBooking,
} from '../controllers/booking.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  createBookingSchema,
  cancelBookingSchema,
} from '../validators/booking.validator';

const router = Router();

router.use(authenticate);

router.post('/',                                  validate(createBookingSchema), createBooking);
router.get('/active',                             getActiveBooking);
router.get('/upcoming',                           getUpcomingBookings);
router.get('/history',                            getBookingHistory);
router.get('/:id',                                getBookingDetail);
router.patch('/:id/cancel',                       validate(cancelBookingSchema), cancelBooking);

export default router;