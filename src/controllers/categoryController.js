import { Category } from '../models/Category.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/apiError.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ displayOrder: 1, name: 1 });
  new ApiResponse(200, categories, 'Fetched categories successfully').send(res);
});

export const getCategoryById = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found', 'CATEGORY_NOT_FOUND');
  new ApiResponse(200, category, 'Category details').send(res);
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, slug, image, description, displayOrder, status } = req.body;
  if (!name) throw new ApiError(400, 'Category name is required', 'MISSING_NAME');

  const generatedSlug = slug || name.toLowerCase().replace(/\s+/g, '-');
  const category = await Category.create({
    name,
    slug: generatedSlug,
    image,
    description,
    displayOrder: displayOrder || 0,
    status: status || 'ACTIVE',
  });

  new ApiResponse(201, category, 'Category created successfully').send(res);
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!category) throw new ApiError(404, 'Category not found', 'CATEGORY_NOT_FOUND');
  new ApiResponse(200, category, 'Category updated successfully').send(res);
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found', 'CATEGORY_NOT_FOUND');
  new ApiResponse(200, null, 'Category deleted successfully').send(res);
});
