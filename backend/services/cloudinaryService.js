import 'dotenv/config';
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Upload file buffer to Cloudinary
export const uploadToCloudinary = (file) => {
  return new Promise((resolve, reject) => {
    const resourceType =
      file.mimetype === 'application/pdf' ? 'raw' : 'image';

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'smokerx',
        resource_type: resourceType,
        type: 'authenticated',
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve(result);
      }
    );

    uploadStream.end(file.buffer);
  });
};

// Delete file from Cloudinary
export const deleteFromCloudinary = async (
  publicId,
  resourceType
) => {
  return cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType,
    type: 'authenticated',
    invalidate: true,
  });
};

// Generate temporary signed URL
export const getCloudinaryAccessUrl = (
  media,
  attachment = false
) => {
  return cloudinary.utils.private_download_url(
    media.cloudinaryPublicId,
    media.cloudinaryFormat,
    {
      resource_type: media.cloudinaryResourceType,
      type: 'authenticated',
      expires_at: Math.floor(Date.now() / 1000) + 60,
      attachment,
    }
  );
};

export default cloudinary;
