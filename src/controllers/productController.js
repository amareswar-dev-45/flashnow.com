import { Product } from '../models/Product.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/apiError.js';
import { ApiResponse } from '../utils/apiResponse.js';

// GET /api/products
export const getProducts = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    subcategory,
    brand,
    minPrice,
    maxPrice,
    sort,
    page = 1,
    limit = 20,
    isActive,
  } = req.query;

  const query = {};

  if (isActive !== undefined) {
    query.isActive = isActive === 'true';
  }

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { brand: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } },
    ];
  }

  if (category) query.category = category;
  if (subcategory) query.subcategory = subcategory;
  if (brand) query.brand = brand;

  if (minPrice || maxPrice) {
    query.sellingPrice = {};
    if (minPrice) query.sellingPrice.$gte = Number(minPrice);
    if (maxPrice) query.sellingPrice.$lte = Number(maxPrice);
  }

  let sortOption = { createdAt: -1 };
  if (sort === 'price-low') sortOption = { sellingPrice: 1 };
  if (sort === 'price-high') sortOption = { sellingPrice: -1 };
  if (sort === 'name') sortOption = { name: 1 };

  const skip = (Number(page) - 1) * Number(limit);

  const [products, total] = await Promise.all([
    Product.find(query)
      .populate('category', 'name slug')
      .populate('subcategory', 'name slug')
      .populate('vendor', 'name email')
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit)),
    Product.countDocuments(query),
  ]);

  new ApiResponse(
    200,
    {
      products,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    },
    'Products retrieved'
  ).send(res);
});

// GET /api/products/:id
export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate('category')
    .populate('subcategory')
    .populate('vendor');

  if (!product) throw new ApiError(404, 'Product not found', 'PRODUCT_NOT_FOUND');
  new ApiResponse(200, product, 'Product details').send(res);
});

// POST /api/products
export const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    brand,
    category,
    subcategory,
    images,
    description,
    unit,
    mrp,
    sellingPrice,
    gstPercentage,
    stock,
    sku,
    vendor,
    isActive,
  } = req.body;

  if (!name || !brand || !category || !unit || !mrp || !sellingPrice) {
    throw new ApiError(400, 'Missing required product fields', 'MISSING_FIELDS');
  }

  const generatedSku = sku || `SKU-${Date.now()}`;
  const generatedSlug = `${name.toLowerCase().replace(/\s+/g, '-')}-${Date.now().toString().slice(-4)}`;

  const product = await Product.create({
    name,
    slug: generatedSlug,
    brand,
    category,
    subcategory: subcategory || null,
    images: images || [],
    description: description || '',
    unit,
    mrp: Number(mrp),
    sellingPrice: Number(sellingPrice),
    gstPercentage: Number(gstPercentage || 5),
    stock: Number(stock || 0),
    sku: generatedSku,
    vendor: vendor || null,
    isActive: isActive !== undefined ? isActive : true,
  });

  new ApiResponse(201, product, 'Product created successfully').send(res);
});

// PATCH /api/products/:id
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!product) throw new ApiError(404, 'Product not found', 'PRODUCT_NOT_FOUND');
  new ApiResponse(200, product, 'Product updated').send(res);
});

// DELETE /api/products/:id
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found', 'PRODUCT_NOT_FOUND');
  new ApiResponse(200, null, 'Product deleted').send(res);
});

// PATCH /api/products/:id/status
export const toggleProductStatus = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found', 'PRODUCT_NOT_FOUND');

  product.isActive = !product.isActive;
  await product.save();

  new ApiResponse(200, product, `Product status updated to ${product.isActive ? 'Active' : 'Inactive'}`).send(res);
});
