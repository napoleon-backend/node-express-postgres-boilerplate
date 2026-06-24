import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as userModels from '../models/user.model.js';

export const findUserByEmail = async (email) => {
  const user = await userModels.findUserByEmail(email);
  return user;
};

export const findUserById = async (id) => {
  const user = await userModels.findUserById(id);
  return user;
};

export const createUser = async (userData) => {
  const { email, password, confirmPassword, ...restOfData } = userData;

  // Checking if the password and passwordConfirm are the same
  if (password !== confirmPassword) {
    throw new Error('Passwords do not match');
  }

  // Checking if the email is already registered
  const existingUser = await userModels.findUserByEmail(email);
  if (existingUser) {
    throw new Error('Email already registered');
  }

  // Hash the password before sending it to the database
  const saltRounds = 12;
  const hashPassword = await bcrypt.hash(password, saltRounds);

  // Sending clean data to the model
  const newUser = await userModels.createUser({
    email,
    password: hashPassword,
    ...restOfData,
  });

  // Prevent sending the password back to the controller
  const { password: _, ...sanitizedUser } = newUser;
  return sanitizedUser;
};

export const loginUser = async (email, password) => {
  const user = await userModels.findUserByEmail(email);

  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new Error('Invalid email or password');
  }

  if (!user.isActive) {
    throw new Error('Your account is deactivated. Please contact support.');
  }

  // Generate JWT
  const token = jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '1d' },
  );

  const { password: _, ...sanitizedUser } = user;
  return { user: sanitizedUser, token };
};

export const updateUser = async (id, userData) => {
  const user = await userModels.findUserById(id);
  if (!user) {
    throw new Error('User not found');
  }
  const updatedUser = await userModels.updateUser(id, userData);
  const { password: _, ...sanitizedUser } = updatedUser;
  return sanitizedUser;
};

export const deactivateUserAccount = async (id) => {
  const user = await userModels.findUserById(id);
  if (!user) {
    throw new Error('User not found');
  }
  return await userModels.updateUser(id, { isActive: false });
};

export const reactivateUserAccount = async (
  email,
  password,
  confirmPassword,
) => {
  // Checking if the password and passwordConfirm are the same
  if (password !== confirmPassword) {
    throw new Error('Passwords do not match');
  }

  const user = await userModels.findUserByEmail(email);
  if (!user) {
    throw new Error('User not found');
  }

  const saltRounds = 12;
  const hashPassword = await bcrypt.hash(password, saltRounds);

  const updatedUser = await userModels.updateUser(user.id, {
    isActive: true,
    password: hashPassword,
  });
  const { password: _, ...sanitizedUser } = updatedUser;
  return sanitizedUser;
};

export const deleteUser = async (id) => {
  const user = await userModels.findUserById(id);
  if (!user) {
    throw new Error('User not found');
  }
  return await userModels.deleteUser(id);
};

export const updatePassword = async (id, password) => {
  const user = await userModels.findUserById(id);
  if (!user) {
    throw new Error('User not found');
  }

  const saltRounds = 12;
  const hashPassword = await bcrypt.hash(password, saltRounds);
  return await userModels.updateUser(id, { password: hashPassword });
};
