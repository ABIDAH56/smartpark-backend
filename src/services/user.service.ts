import prisma from '../config/prisma';
import { UpdateProfileInput } from '../validators/user.validator';

export const getProfileService = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id:           true,
      name:         true,
      email:        true,
      phone:        true,
      birthdate:    true,
      profilePhoto: true,
      createdAt:    true,
      updatedAt:    true,
    },
  });

  if (!user) throw new Error('User tidak ditemukan');
  return user;
};

export const updateProfileService = async (
  userId: string,
  input: UpdateProfileInput
) => {
  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      name:      input.name,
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
      updatedAt:    true,
    },
  });

  return user;
};

export const uploadProfilePhotoService = async (
  userId: string,
  filename: string
) => {
  const photoUrl = `/uploads/profiles/${filename}`;

  const user = await prisma.user.update({
    where: { id: userId },
    data:  { profilePhoto: photoUrl },
    select: {
      id:           true,
      name:         true,
      email:        true,
      profilePhoto: true,
    },
  });

  return user;
};