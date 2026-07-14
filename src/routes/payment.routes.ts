import { Router } from 'express';
import {
  getPaymentDetail,
  paymentSuccess,
  paymentFailed,
} from '../controllers/payment.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/:bookingId',         getPaymentDetail);
router.post('/:bookingId/success', paymentSuccess);
router.post('/:bookingId/failed',  paymentFailed);

export default router;