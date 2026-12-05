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
  const extension = (file.originalname || "")
    .slice(file.originalname.lastIndexOf("."))
    .toLowerCase();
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

export default upload;
