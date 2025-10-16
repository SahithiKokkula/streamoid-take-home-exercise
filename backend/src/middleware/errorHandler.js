const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      error: 'File too large',
      message: 'File size cannot exceed 5MB'
    });
  }

  if (err.message === 'Only CSV files are allowed') {
    return res.status(400).json({
      error: 'Invalid file type',
      message: 'Only CSV files are allowed'
    });
  }

  if (err.name === 'SequelizeValidationError') {
    const errors = err.errors.map(e => e.message);
    return res.status(400).json({
      error: 'Validation error',
      message: errors.join(', ')
    });
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({
      error: 'Duplicate entry',
      message: 'A product with this SKU already exists'
    });
  }

  if (err.name === 'SequelizeDatabaseError') {
    return res.status(500).json({
      error: 'Database error',
      message: 'Database operation failed'
    });
  }

  res.status(500).json({
    error: 'Internal server error',
    message: 'Something went wrong on the server'
  });
};

module.exports = errorHandler;