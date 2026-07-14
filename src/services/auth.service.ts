import prisma from '../config/prisma';
import { hashPassword, comparePassword } from '../utils/hash';
import { generateTokenPair, verifyRefreshToken } from '../utils/jwt';
import { RegisterInput, LoginInput, ChangePasswordInput } from '../validators/auth.validator';

export const registerService = async (input: RegisterInput) => {
  // Cek email sudah terdaftar
  const existingUser = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (existingUser) {
    throw new Error('Email sudah terdaftar');
  }

  // Hash password
  const hashedPassword = await hashPassword(input.password);

  // Buat user baru
  const user = await prisma.user.create({
    data: {
      name:      input.name,
      email:     input.email,
      password:  hashedPassword,
      phone:     input.phone,
      birthdate: input.birthdate,
    },
    select: {
      id:           true,
      name:         true,
      email:        true,
      phone:        true,
      birthdate:    true,
      profilePhoto: true,
      createdAt:    true,
    },
  });

  // Generate tokens
  const tokens = generateTokenPair({ userId: user.id, email: user.email });

  // Simpan refresh token ke DB
  await prisma.user.update({
    where: { id: user.id },
    data:  { refreshToken: tokens.refreshToken },
  });

  return { user, tokens };
};

export const loginService = async (input: LoginInput) => {
  // Cek user ada
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (!user) {
    throw new Error('Email atau password salah');
  }

  if (!user.isActive) {
    throw new Error('Akun tidak aktif');
  }

  // Verifikasi password
  const isPasswordValid = await comparePassword(input.password, user.password);
  if (!isPasswordValid) {
    throw new Error('Email atau password salah');
  }

  // Generate tokens
  const tokens = generateTokenPair({ userId: user.id, email: user.email });

  // Simpan refresh token
  await prisma.user.update({
    where: { id: user.id },
    data:  { refreshToken: tokens.refreshToken },
  });

  const userResponse = {
    id:           user.id,
    name:         user.name,
    email:        user.email,
    phone:        user.phone,
    birthdate:    user.birthdate,
    profilePhoto: user.profilePhoto,
    createdAt:    user.createdAt,
  };

  return { user: userResponse, tokens };
};

export const logoutService = async (userId: string) => {
  await prisma.user.update({
    where: { id: userId },
    data:  { refreshToken: null },
  });
};

export const refreshTokenService = async (refreshToken: string) => {
  // Verifikasi refresh token
  const decoded = verifyRefreshToken(refreshToken);

  // Cek refresh token di DB
  const user = await prisma.user.findFirst({
    where: {
      id:           decoded.userId,
      refreshToken: refreshToken,
    },
  });

  if (!user) {
    throw new Error('Refresh token tidak valid');
  }

  // Generate token baru
  const tokens = generateTokenPair({ userId: user.id, email: user.email });

  // Update refresh token di DB
  await prisma.user.update({
    where: { id: user.id },
    data:  { refreshToken: tokens.refreshToken },
  });

  return tokens;
};

export const changePasswordService = async (
  userId: string,
  input: ChangePasswordInput
) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new Error('User tidak ditemukan');
  }

  // Verifikasi password lama
  const isPasswordValid = await comparePassword(
    input.currentPassword,
    user.password
  );

  if (!isPasswordValid) {
    throw new Error('Password lama tidak benar');
  }

  // Hash password baru
  const hashedNewPassword = await hashPassword(input.newPassword);

  await prisma.user.update({
    where: { id: userId },
    data:  { password: hashedNewPassword },
  });
};