import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port:       parseInt(process.env.PORT || '3000', 10),
  nodeEnv:    process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',

  jwt: {
    secret:         process.env.JWT_SECRET!,
    refreshSecret:  process.env.JWT_REFRESH_SECRET!,
    expiresIn:      process.env.JWT_EXPIRES_IN    || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },

  upload: {
    path:        process.env.UPLOAD_PATH  || 'uploads',
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '5242880', 10),
  },
} as const;