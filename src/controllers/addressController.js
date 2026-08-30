import { Address } from '../models/Address.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/apiError.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const getAddresses = asyncHandler(async (req, res) => {
  const addresses = await Address.find({ user: req.user._id }).sort({ isDefault: -1, createdAt: -1 });
  new ApiResponse(200, addresses, 'User addresses').send(res);
});

export const addAddress = asyncHandler(async (req, res) => {
  const { fullName, phone, line1, line2, city, state, pincode, isDefault } = req.body;
  if (!fullName || !phone || !line1 || !city || !state || !pincode) {
    throw new ApiError(400, 'Missing required address fields', 'MISSING_FIELDS');
  }

  if (isDefault) {
    await Address.updateMany({ user: req.user._id }, { isDefault: false });
  }

  const address = await Address.create({
    user: req.user._id,
    fullName,
    phone,
    line1,
    line2: line2 || '',
    city,
    state,
    pincode,
    isDefault: isDefault !== undefined ? isDefault : true,
  });

  new ApiResponse(201, address, 'Address added successfully').send(res);
});

export const updateAddress = asyncHandler(async (req, res) => {
  if (req.body.isDefault) {
    await Address.updateMany({ user: req.user._id }, { isDefault: false });
  }
  const address = await Address.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true }
  );
  if (!address) throw new ApiError(404, 'Address not found', 'ADDRESS_NOT_FOUND');
  new ApiResponse(200, address, 'Address updated').send(res);
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const address = await Address.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!address) throw new ApiError(404, 'Address not found', 'ADDRESS_NOT_FOUND');
  new ApiResponse(200, null, 'Address deleted').send(res);
});
