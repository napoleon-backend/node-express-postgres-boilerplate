import prisma from '../../../config/prisma.js';

// Find a user by id
export const findUserById = async (id) => {
  const user = await prisma.user.findUnique({
    where: {
      id,
    },
  });
  return user;
};

// Find a user by email
export const findUserByEmail = async (email) => {
  const user = await prisma.user.findUnique({
    where: {
      email,
    },
  });
  return user;
};

// Create a user
export const createUser = async (userData) => {
  const user = await prisma.user.create({
    data: userData,
  });
  return user;
};

// Update a user
export const updateUser = async (id, userData) => {
  const user = await prisma.user.update({
    where: {
      id,
    },
    data: userData,
  });
  return user;
};

// Delete a user
export const deleteUser = async (id) => {
  const user = await prisma.user.delete({
    where: {
      id,
    },
  });
  return user;
};
