import multer from 'multer';

const storage = multer.memoryStorage();

const ALLOWED_IMAGE_MIME = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_DOC_MIME = ['application/pdf'];

export const uploadImage = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIME.includes(file.mimetype)) {
      return cb(new Error('Only JPG, PNG, or WEBP images up to 2 MB are allowed.'));
    }
    cb(null, true);
  },
});

export const uploadResume = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_DOC_MIME.includes(file.mimetype)) {
      return cb(new Error('Only PDF resumes up to 5 MB are allowed.'));
    }
    cb(null, true);
  },
});
