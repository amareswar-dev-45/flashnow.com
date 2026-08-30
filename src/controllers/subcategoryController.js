import { Subcategory } from '../models/Subcategory.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/apiError.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const getSubcategories = asyncHandler(async (req, res) => {
  const { categoryId } = req.query;
  const filter = categoryId ? { category: categoryId } : {};
  const subcategories = await Subcategory.find(filter).populate('category').sort({ displayOrder: 1, name: 1 });
  new ApiResponse(200, subcategories, 'Fetched subcategories').send(res);
});

export const getSubcategoryById = asyncHandler(async (req, res) => {
  const subcategory = await Subcategory.findById(req.params.id).populate('category');
  if (!subcategory) throw new ApiError(404, 'Subcategory not found', 'SUBCATEGORY_NOT_FOUND');
  new ApiResponse(200, subcategory, 'Subcategory details').send(res);
});

export const createSubcategory = asyncHandler(async (req, res) => {
  const { name, category, slug, image, displayOrder, status } = req.body;
  if (!name || !category) throw new ApiError(400, 'Name and Category ID are required', 'MISSING_FIELDS');

  const generatedSlug = slug || name.toLowerCase().replace(/\s+/g, '-');
  const subcategory = await Subcategory.create({
    name,
    category,
    slug: generatedSlug,
    image,
    displayOrder: displayOrder || 0,
    status: status || 'ACTIVE',
  });

  new ApiResponse(201, subcategory, 'Subcategory created successfully').send(res);
});

export const updateSubcategory = asyncHandler(async (req, res) => {
  const subcategory = await Subcategory.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!subcategory) throw new ApiError(404, 'Subcategory not found', 'SUBCATEGORY_NOT_FOUND');
  new ApiResponse(200, subcategory, 'Subcategory updated').send(res);
});

export const deleteSubcategory = asyncHandler(async (req, res) => {
  const subcategory = await Subcategory.findByIdAndDelete(req.params.id);
  if (!subcategory) throw new ApiError(404, 'Subcategory not found', 'SUBCATEGORY_NOT_FOUND');
  new ApiResponse(200, null, 'Subcategory deleted').send(res);
});
