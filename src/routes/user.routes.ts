import { Router } from 'express';
import {
  getProfile,
  updateProfile,
  uploadProfilePhoto,
} from '../controllers/user.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { updateProfileSchema } from '../validators/user.validator';
import { uploadProfile } from '../middlewares/upload.middleware';

const router = Router();

// Semua route user butuh autentikasi
router.use(authenticate);

router.get('/profile',              getProfile);
router.put('/profile',              validate(updateProfileSchema), updateProfile);
router.post('/profile/photo',       uploadProfile, uploadProfilePhoto);

export default router;