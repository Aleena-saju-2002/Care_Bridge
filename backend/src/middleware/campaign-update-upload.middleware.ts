import { HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import { UPDATE_LIMITS } from '../constants/campaign';
import { UPLOAD_FOLDERS } from '../constants/uploads';
import AppError from '../errors/app.error';
import { config } from '../config/env';
import { createUploader } from './upload.factory';

const IMAGE_TYPES = new Set(['image/jpeg', 'image/png']);

const { directory, upload } = createUploader({
  folder: UPLOAD_FOLDERS.CAMPAIGN_UPDATES,
  maxFileBytes: config.uploads.medicalMaxFileBytes,
  maxFiles: UPDATE_LIMITS.MAX_PHOTOS,
  fileFilter: (file) => (IMAGE_TYPES.has(file.mimetype) ? null : new AppError(MESSAGES.FILE.PHOTO_TYPE, HttpStatus.BAD_REQUEST)),
});

// Private folder: photos are only sent through the logged-in campaign route
export const CAMPAIGN_UPDATE_UPLOAD_DIR = directory;

export const updatePhotos = upload.fields([{ name: 'photos', maxCount: UPDATE_LIMITS.MAX_PHOTOS }]);