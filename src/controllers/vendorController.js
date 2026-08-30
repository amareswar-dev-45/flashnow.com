import { Vendor } from '../models/Vendor.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/apiError.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const getVendors = asyncHandler(async (req, res) => {
  const vendors = await Vendor.find().sort({ createdAt: -1 });
  new ApiResponse(200, vendors, 'Fetched vendors').send(res);
});

export const getVendorById = asyncHandler(async (req, res) => {
  const vendor = await Vendor.findById(req.params.id);
  if (!vendor) throw new ApiError(404, 'Vendor not found', 'VENDOR_NOT_FOUND');
  new ApiResponse(200, vendor, 'Vendor details').send(res);
});

export const createVendor = asyncHandler(async (req, res) => {
  const { name, email, phone, address, gstNumber, status } = req.body;
  if (!name || !email || !phone) {
    throw new ApiError(400, 'Name, email, and phone are required', 'MISSING_FIELDS');
  }

  const vendor = await Vendor.create({ name, email, phone, address, gstNumber, status: status || 'ACTIVE' });
  new ApiResponse(201, vendor, 'Vendor registered successfully').send(res);
});

export const updateVendor = asyncHandler(async (req, res) => {
  const vendor = await Vendor.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!vendor) throw new ApiError(404, 'Vendor not found', 'VENDOR_NOT_FOUND');
  new ApiResponse(200, vendor, 'Vendor details updated').send(res);
});

export const deleteVendor = asyncHandler(async (req, res) => {
  const vendor = await Vendor.findByIdAndDelete(req.params.id);
  if (!vendor) throw new ApiError(404, 'Vendor not found', 'VENDOR_NOT_FOUND');
  new ApiResponse(200, null, 'Vendor removed').send(res);
});
