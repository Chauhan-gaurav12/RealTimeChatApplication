
import multer from 'multer';

// Store uploaded files temporarily in memory.
// Cloudinary will receive the file buffer.
const storage = multer.memoryStorage();

// Allowed file formats
const allowedMimes = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
];

// Validate uploaded file type
const fileFilter = (req, file, cb) => {
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Unsupported file format'), false);
  }
};

// Multer configuration
const upload = multer({
  storage,

  limits: {
    fileSize: 10 * 1024 * 1024, // Maximum 10 MB
  },

  fileFilter,
});

export default upload;
