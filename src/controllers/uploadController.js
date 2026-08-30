import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/apiError.js';
import { ApiResponse } from '../utils/apiResponse.js';

// POST /api/upload/image
export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'No image file uploaded', 'MISSING_FILE');
  }

  const imageUrl = req.file.path || req.file.secure_url;
  new ApiResponse(200, { url: imageUrl }, 'Image uploaded successfully to Cloudinary').send(res);
});
