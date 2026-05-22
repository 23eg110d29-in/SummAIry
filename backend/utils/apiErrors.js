/**
 * Maps Mongoose / app errors to HTTP JSON responses.
 */
const formatValidationError = (error) => {
  if (error.name !== 'ValidationError' || !error.errors) {
    return error.message || 'Validation failed';
  }
  return Object.values(error.errors)
    .map((e) => e.message)
    .join('. ');
};

const handleControllerError = (res, error, context = 'Request') => {
  console.error(`${context} Error:`, error.message);

  if (error.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: formatValidationError(error),
    });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid ID format.',
    });
  }

  const status = error.statusCode || 500;
  return res.status(status).json({
    success: false,
    message: error.message || `Server error during ${context.toLowerCase()}`,
  });
};

module.exports = {
  formatValidationError,
  handleControllerError,
};
