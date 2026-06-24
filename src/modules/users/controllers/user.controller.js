import * as userService from '../services/user.service.js';
import asyncHandler from '../../../utils/asyncHandler.js';
import { ApiResponse } from '../../../utils/ApiResponse.js';

export const register = asyncHandler(async (req, res) => {
  const user = await userService.createUser(req.body);
  new ApiResponse(201, { user }, 'User registered successfully').send(res);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { user, token } = await userService.loginUser(email, password);
  new ApiResponse(200, { user, token }, 'Login successful').send(res);
});

export const reactivateAccount = asyncHandler(async (req, res) => {
  const { email, password, confirmPassword } = req.body;
  const user = await userService.reactivateUserAccount(
    email,
    password,
    confirmPassword,
  );
  new ApiResponse(200, { user }, 'Account reactivated successfully').send(res);
});

export const logout = (req, res) => {
  new ApiResponse(200, null, 'Logged out successfully').send(res);
};

export const getProfile = asyncHandler(async (req, res) => {
  const user = await userService.findUserById(req.user.id);
  new ApiResponse(200, { user }, 'Profile retrieved successfully').send(res);
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateUser(req.user.id, req.body);
  new ApiResponse(200, { user }, 'Profile updated successfully').send(res);
});

export const deactivateMe = asyncHandler(async (req, res) => {
  await userService.deactivateUserAccount(req.user.id);
  new ApiResponse(200, null, 'Account deactivated successfully').send(res);
});

export const deleteMe = asyncHandler(async (req, res) => {
  await userService.deleteUser(req.user.id);
  new ApiResponse(200, null, 'Account deleted successfully').send(res);
});
