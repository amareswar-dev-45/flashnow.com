import crypto from 'crypto';
import bcrypt from 'bcryptjs';

export const generateNumericOTP = (length = 6) => {
  let otp = '';
  for (let i = 0; i < length; i++) {
    otp += Math.floor(Math.random() * 10).toString();
  }
  return otp;
};

export const hashOTP = async (otp) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(otp, salt);
};

export const verifyOTP = async (otp, hash) => {
  return await bcrypt.compare(otp, hash);
};
