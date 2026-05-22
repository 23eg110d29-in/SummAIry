/**
 * Upload limits — configurable via MAX_FILE_SIZE_MB in .env.
 * Defaults to 50 MB if unset.
 */
const envMb = process.env.MAX_FILE_SIZE_MB?.trim();
const MAX_FILE_SIZE_MB =
  envMb !== undefined && envMb !== '' && !Number.isNaN(Number(envMb))
    ? Number(envMb)
    : 50; // Default to 50 MB

const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

const hasUploadSizeLimit = true; // Always enforce a limit

module.exports = {
  MAX_FILE_SIZE_MB,
  MAX_FILE_SIZE_BYTES,
  hasUploadSizeLimit,
};
