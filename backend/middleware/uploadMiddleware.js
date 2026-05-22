const multer = require('multer');
const path = require('path');
const { MAX_FILE_SIZE_BYTES } = require('../config/uploadLimits');

const storage = multer.memoryStorage();

// Allowed extensions and their corresponding MIME types
const ALLOWED_TYPES = {
  '.pdf': ['application/pdf'],
  '.txt': ['text/plain'],
  '.docx': [
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ],
};

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const allowedMimes = ALLOWED_TYPES[ext];

  if (allowedMimes && allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else if (allowedMimes) {
    // Extension matches but MIME doesn't — still allow (some OS report wrong MIME)
    console.warn(
      `[upload] MIME mismatch for ${file.originalname}: got ${file.mimetype}, expected ${allowedMimes.join('/')}`
    );
    cb(null, true);
  } else {
    cb(
      new Error(
        'Invalid file type. Only PDF, TXT, and DOCX files are allowed.'
      ),
      false
    );
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
  },
});

module.exports = upload;
