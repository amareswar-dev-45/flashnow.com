import { User } from '../models/User.js';
import { OTP } from '../models/OTP.js';
import { generateNumericOTP, hashOTP, verifyOTP } from '../utils/otp.js';
import { generateToken } from '../utils/jwt.js';
import { sendOTPEmail } from '../services/emailService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/apiError.js';
import { ApiResponse } from '../utils/apiResponse.js';
import bcrypt from 'bcryptjs';

// POST /api/auth/register
export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  if (!email || !password || !name) {
    throw new ApiError(400, 'Name, email, and password are required', 'MISSING_FIELDS');
  }

  const existingUser = await User.findOne({ email });
  if (existingUser && existingUser.isEmailVerified) {
    throw new ApiError(409, 'User with this email already exists', 'USER_EXISTS');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  let user = existingUser;
  if (!user) {
    user = await User.create({
      name,
      email,
      passwordHash,
      phone: phone || '',
      isEmailVerified: false,
    });
  } else {
    user.name = name;
    user.passwordHash = passwordHash;
    user.phone = phone || user.phone;
    await user.save();
  }

  // Generate & dispatch OTP
  const rawOTP = generateNumericOTP(6);
  const otpHash = await hashOTP(rawOTP);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

  await OTP.create({
    email,
    otpHash,
    purpose: 'REGISTER',
    expiresAt,
  });

  // Send real email via Nodemailer
  await sendOTPEmail(email, rawOTP, 'Registration');

  new ApiResponse(200, { email }, 'OTP code dispatched to email').send(res);
});

// POST /api/auth/verify-otp
export const verifyOtp = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    throw new ApiError(400, 'Email and OTP are required', 'MISSING_FIELDS');
  }

  const latestOtpRecord = await OTP.findOne({ email, verified: false }).sort({ createdAt: -1 });
  if (!latestOtpRecord) {
    throw new ApiError(400, 'Invalid or expired OTP code', 'OTP_EXPIRED');
  }

  const isMatch = await verifyOTP(otp, latestOtpRecord.otpHash);
  if (!isMatch) {
    latestOtpRecord.attempts += 1;
    await latestOtpRecord.save();
    throw new ApiError(400, 'Incorrect OTP code entered', 'INVALID_OTP');
  }

  latestOtpRecord.verified = true;
  await latestOtpRecord.save();

  const user = await User.findOne({ email });
  if (user) {
    user.isEmailVerified = true;
    await user.save();

    const token = generateToken({ id: user._id, email: user.email, role: user.role });

    return new ApiResponse(
      200,
      {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      'Account verified and logged in successfully'
    ).send(res);
  }

  new ApiResponse(200, null, 'OTP verified successfully').send(res);
});

// POST /api/auth/resend-otp
export const resendOtp = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) throw new ApiError(400, 'Email is required', 'MISSING_FIELDS');

  const rawOTP = generateNumericOTP(6);
  const otpHash = await hashOTP(rawOTP);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await OTP.create({
    email,
    otpHash,
    purpose: 'REGISTER',
    expiresAt,
  });

  await sendOTPEmail(email, rawOTP, 'Resend OTP');
  new ApiResponse(200, { email }, 'New OTP sent to email').send(res);
});

// POST /api/auth/login
export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required', 'MISSING_FIELDS');
  }

  // Prototype admin check per PRD
  if (email === 'nayakamareswar3@gmail.com' && password === '1234567890') {
    const token = generateToken({ id: 'prototype-admin-id', email, role: 'ADMIN' });
    return new ApiResponse(
      200,
      {
        token,
        user: {
          id: 'prototype-admin-id',
          name: 'Amareswar Nayak',
          email: 'nayakamareswar3@gmail.com',
          role: 'ADMIN',
        },
      },
      'Admin logged in successfully'
    ).send(res);
  }

  const user = await User.findOne({ email });
  if (!user) {
    throw new ApiError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }

  const token = generateToken({ id: user._id, email: user.email, role: user.role });

  new ApiResponse(
    200,
    {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    },
    'Logged in successfully'
  ).send(res);
});

// GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  new ApiResponse(200, req.user, 'Current user profile').send(res);
});
