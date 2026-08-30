import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Category } from '../models/Category.js';
import { Subcategory } from '../models/Subcategory.js';
import { Vendor } from '../models/Vendor.js';
import { Product } from '../models/Product.js';
import { DeliveryPartner } from '../models/DeliveryPartner.js';
import { Order } from '../models/Order.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    await connectDB();
    console.log('[Seeder] Cleaning existing database records...');

    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Subcategory.deleteMany({}),
      Vendor.deleteMany({}),
      Product.deleteMany({}),
      DeliveryPartner.deleteMany({}),
      Order.deleteMany({}),
    ]);

    console.log('[Seeder] Creating Admin User...');
    const adminPasswordHash = await bcrypt.hash('1234567890', 10);
    const adminUser = await User.create({
      name: 'Amareswar Nayak',
      email: 'nayakamareswar3@gmail.com',
      passwordHash: adminPasswordHash,
      phone: '+91 98765 12345',
      isEmailVerified: true,
      role: 'ADMIN',
    });

    console.log('[Seeder] Creating Categories & Subcategories...');
    const catVeg = await Category.create({
      name: 'Fresh Vegetables & Fruits',
      slug: 'vegetables-fruits',
      image: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&q=80&w=300',
      description: 'Farm-fresh organic vegetables and seasonal fruits.',
      displayOrder: 1,
    });

    const catDairy = await Category.create({
      name: 'Dairy, Bread & Eggs',
      slug: 'dairy-bread-eggs',
      image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&q=80&w=300',
      description: 'Fresh milk, butter, cheese, artisan bread, and fresh eggs.',
      displayOrder: 2,
    });

    const catBev = await Category.create({
      name: 'Beverages & Soft Drinks',
      slug: 'beverages',
      image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&q=80&w=300',
      description: 'Juices, sodas, energy drinks, tea, and roasted coffee.',
      displayOrder: 3,
    });

    const subVeg = await Subcategory.create({
      name: 'Fresh Vegetables',
      category: catVeg._id,
      slug: 'fresh-vegetables',
      image: 'https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c?auto=format&fit=crop&q=80&w=200',
    });

    console.log('[Seeder] Creating Vendors...');
    const vendor1 = await Vendor.create({
      name: 'GreenFarm Organics',
      email: 'supply@greenfarm.io',
      phone: '+91 98765 43210',
      address: 'Vashi APMC Market, Navi Mumbai',
      gstNumber: '27AAACG1234F1Z5',
    });

    console.log('[Seeder] Creating Products...');
    const prod1 = await Product.create({
      name: 'Organic Red Tomatoes',
      slug: 'organic-red-tomatoes',
      brand: 'GreenFarm',
      category: catVeg._id,
      subcategory: subVeg._id,
      images: ['https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&q=80&w=400'],
      unit: '1 kg',
      mrp: 60,
      sellingPrice: 45,
      gstPercentage: 5,
      stock: 150,
      sku: 'VEG-TOM-01',
      vendor: vendor1._id,
    });

    const prod2 = await Product.create({
      name: 'Fresh Whole Milk Toned',
      slug: 'fresh-whole-milk-toned',
      brand: 'Amul',
      category: catDairy._id,
      images: ['https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&q=80&w=400'],
      unit: '1 L',
      mrp: 68,
      sellingPrice: 62,
      gstPercentage: 5,
      stock: 200,
      sku: 'DY-MLK-02',
      vendor: vendor1._id,
    });

    console.log('[Seeder] Creating Delivery Partners...');
    const partner1 = await DeliveryPartner.create({
      name: 'Rahul Verma',
      email: 'rahul.v@flashnow.com',
      phone: '+91 98760 11223',
      vehicleNumber: 'MH-04-EK-9821 (EV Scooter)',
      address: 'Bandra West, Mumbai',
      status: 'AVAILABLE',
    });

    console.log('[Seeder] Database successfully populated!');
    process.exit(0);
  } catch (error) {
    console.error('[Seeder Error] Failed to seed database:', error);
    process.exit(1);
  }
};

seedDatabase();
