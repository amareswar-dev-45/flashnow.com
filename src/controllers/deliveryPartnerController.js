import { DeliveryPartner } from '../models/DeliveryPartner.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/apiError.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const getDeliveryPartners = asyncHandler(async (req, res) => {
  const partners = await DeliveryPartner.find().sort({ createdAt: -1 });
  new ApiResponse(200, partners, 'Fetched delivery partners').send(res);
});

export const getDeliveryPartnerById = asyncHandler(async (req, res) => {
  const partner = await DeliveryPartner.findById(req.params.id);
  if (!partner) throw new ApiError(404, 'Delivery partner not found', 'PARTNER_NOT_FOUND');
  new ApiResponse(200, partner, 'Delivery partner details').send(res);
});

export const createDeliveryPartner = asyncHandler(async (req, res) => {
  const { name, email, phone, vehicleNumber, address, status } = req.body;
  if (!name || !email || !phone || !vehicleNumber) {
    throw new ApiError(400, 'Name, email, phone, and vehicle number are required', 'MISSING_FIELDS');
  }

  const partner = await DeliveryPartner.create({
    name,
    email,
    phone,
    vehicleNumber,
    address,
    status: status || 'AVAILABLE',
  });

  new ApiResponse(201, partner, 'Delivery partner registered').send(res);
});

export const updateDeliveryPartner = asyncHandler(async (req, res) => {
  const partner = await DeliveryPartner.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!partner) throw new ApiError(404, 'Delivery partner not found', 'PARTNER_NOT_FOUND');
  new ApiResponse(200, partner, 'Delivery partner updated').send(res);
});

export const deleteDeliveryPartner = asyncHandler(async (req, res) => {
  const partner = await DeliveryPartner.findByIdAndDelete(req.params.id);
  if (!partner) throw new ApiError(404, 'Delivery partner not found', 'PARTNER_NOT_FOUND');
  new ApiResponse(200, null, 'Delivery partner deleted').send(res);
});
