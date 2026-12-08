import cloudinary from '../../config/cloudinary.js';
import AppError from '../../utils/AppError.js';
import logger from '../../utils/logger.js';
/**
 * Uploads an image from TMDB to Cloudinary and returns the URL.
 * @param {string} imageUrl - The URL of the image to upload.
 * @param {object} options - Options for the upload.
 * @return {Promise<string>} - The URL of the uploaded image.
 */
export const uploadImageFromUrl = async (imageUrl, options = {}) => {
  if (!imageUrl) return null;
  logger.debug(
    `Uploading image to Cloudinary from URL: ${imageUrl.substring(0, 50)}...`
  );
  try {
    // B13: the caller's options (folder / public_id / overwrite) used to
    // be silently dropped — every TMDB image landed in one fixed folder
    // with a random public_id, so overwrites never happened and duplicate
    // uploads piled up. They are honored now, with the old folder as the
    // default when the caller passes nothing.
    const result = await cloudinary.uploader.upload(imageUrl, {
      folder: 'parsflix/uploads',
      ...options,
    });
    logger.debug(`Successfully uploaded to Cloudinary: ${result.secure_url}`);
    return result;
  } catch (error) {
    logger.error(
      `Failed to upload image from URL ${imageUrl} to Cloudinary:`,
      error
    );
    return null;
  }
};

/**
 * Extracts the Cloudinary public_id from a delivery URL
 * (…/upload/v1234567/<folder>/<name>.jpg → <folder>/<name>).
 * Returns null for non-Cloudinary or unparsable URLs.
 */
export const extractCloudinaryPublicId = (url) => {
  if (!url || typeof url !== 'string') return null;
  const marker = '/upload/';
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  let rest = url.slice(idx + marker.length);
  rest = rest.replace(/^v\d+\//, ''); // version segment
  const dot = rest.lastIndexOf('.');
  if (dot > 0) rest = rest.slice(0, dot);
  try {
    return decodeURIComponent(rest);
  } catch {
    return rest;
  }
};

/**
 * Best-effort deletion of an image asset by URL or public_id. Failures
 * are logged, never thrown — a Cloudinary outage must not block the
 * database operation that triggered the cleanup.
 */
export const deleteImageFromCloudinary = async (urlOrPublicId) => {
  if (!urlOrPublicId) return;
  const publicId =
    urlOrPublicId.includes('cloudinary') || urlOrPublicId.startsWith('http')
      ? extractCloudinaryPublicId(urlOrPublicId)
      : urlOrPublicId;
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
  } catch (error) {
    logger.warn(
      `Failed to delete Cloudinary asset ${publicId}: ${error.message || error}`
    );
  }
};
