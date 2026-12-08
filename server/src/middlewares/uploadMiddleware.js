import multer from "multer";
import AppError from "../utils/AppError.js";

// assign a memory for temp storage (as disk)
const storage = multer.memoryStorage();

// S5: the filter used to trust ONLY the client-supplied mimetype, which
// is trivially spoofable. The extension must agree with the mimetype now
// (defense in depth — the real enforcement is that uploads go to
// Cloudinary as images, but the check should not be a single spoofable
// signal).
const ALLOWED_IMAGE_TYPES = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
  "image/gif": [".gif"],
};

// filter the files for only picture files
const fileFilter = (req, file, cb) => {
  const allowedExtensions = ALLOWED_IMAGE_TYPES[file.mimetype];
  const dotIndex = (file.originalname || "").lastIndexOf(".");
  const extension =
    dotIndex > 0 ? file.originalname.slice(dotIndex).toLowerCase() : "";
  if (allowedExtensions && allowedExtensions.includes(extension)) {
    cb(null, true);
  } else {
    cb(new AppError("فایل ارسال شده عکس نیست!", 400), false);
  }
};
// set Limit for max size upload
// S5: this object was passed to multer as `Limits` (capital L) — multer
// silently ignores unknown options, so the 5MB cap NEVER applied and a
// 7MB file sailed through to Cloudinary (with memoryStorage, an unbounded
// upload is also a RAM-exhaustion DoS). It is `limits` now, and multer
// itself was upgraded 1.4.5-lts.2 -> ^2.0.1 (the 1.x line carries public
// DoS CVEs fixed in 2.x).
const limits = {
  fileSize: 1024 * 1024 * 5, // 5MB
};
const upload = multer({ storage, fileFilter, limits });

// Magic-byte verification, run AFTER multer (memory storage keeps the
// buffer). Mimetype + extension are both client-supplied and spoofable;
// the file's own signature is not. A mismatch means the upload is not
// really the image it claims to be.
const IMAGE_SIGNATURES = [
  { type: 'image/jpeg', test: (b) => b.length > 2 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { type: 'image/png', test: (b) => b.length > 3 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  { type: 'image/gif', test: (b) => b.length > 2 && b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 },
  {
    type: 'image/webp',
    test: (b) =>
      b.length > 11 &&
      b.toString('ascii', 0, 4) === 'RIFF' &&
      b.toString('ascii', 8, 12) === 'WEBP',
  },
];

export const verifyImageContent = (req, res, next) => {
  const files = [];
  if (req.file) files.push(req.file);
  if (Array.isArray(req.files)) files.push(...req.files);
  else if (req.files && typeof req.files === 'object') {
    for (const list of Object.values(req.files)) files.push(...list);
  }
  for (const file of files) {
    if (!file.buffer) continue;
    const matched = IMAGE_SIGNATURES.find((sig) => sig.test(file.buffer));
    if (!matched || matched.type !== file.mimetype) {
      return next(new AppError('محتوای فایل با نوع اعلام‌شده مطابقت ندارد.', 400));
    }
  }
  next();
};

export default upload;
