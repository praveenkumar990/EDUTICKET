/**
 * Global error-handling middleware.
 * Catches all unhandled errors thrown or passed via next(err).
 */
const errorHandler = (err, req, res, _next) => {
  // Log the full error in development for debugging
  if (process.env.NODE_ENV === 'development') {
    console.error('🔥 Error:', err.stack || err.message);
  } else {
    console.error('🔥 Error:', err.message);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  // Mongoose bad ObjectId
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    return res.status(400).json({
      success: false,
      message: 'Invalid resource ID format',
    });
  }

  // Default to 500
  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500
      ? 'Something went wrong on our end. Please try later.'
      : err.message;

  res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = errorHandler;
