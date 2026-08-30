import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    brand: { type: String, required: true, trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    subcategory: { type: mongoose.Schema.Types.ObjectId, ref: 'Subcategory' },
    images: [{ type: String }],
    description: { type: String, default: '' },
    unit: { type: String, required: true },
    mrp: { type: Number, required: true, min: 0 },
    sellingPrice: { type: Number, required: true, min: 0 },
    gstPercentage: { type: Number, default: 5 },
    stock: { type: Number, required: true, default: 0 },
    sku: { type: String, required: true, unique: true },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Indexes per section 33 of backend.prd
productSchema.index({ name: 'text', brand: 'text', description: 'text' });
productSchema.index({ category: 1, subcategory: 1 });

export const Product = mongoose.model('Product', productSchema);
