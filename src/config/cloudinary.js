import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import multer from 'multer';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'yw5yecav',
  api_key: process.env.CLOUDINARY_API_KEY || '784121743284774',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'Hif7o0ha7ZeCI39gEHhH5FpY2tg',
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'flashnow_products',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 800, height: 800, crop: 'limit' }],
  },
});

export const upload = multer({ storage: storage });
export { cloudinary };
