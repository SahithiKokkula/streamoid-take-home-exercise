const Joi = require('joi');

const productSchema = Joi.object({
  sku: Joi.string().required().trim().min(1).max(100),
  name: Joi.string().required().trim().min(1).max(255),
  brand: Joi.string().required().trim().min(1).max(100),
  color: Joi.string().optional().allow('').trim().max(50),
  size: Joi.string().optional().allow('').trim().max(20),
  mrp: Joi.number().required().min(0),
  price: Joi.number().required().min(0),
  quantity: Joi.number().required().min(0).integer()
});

const validateProduct = (product, rowNumber = null) => {
  const result = {
    isValid: false,
    product: null,
    errors: []
  };

  const { error, value } = productSchema.validate(product, { 
    abortEarly: false,
    stripUnknown: true 
  });

  if (error) {
    result.errors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message,
      value: detail.context.value
    }));
  } else {
    const businessErrors = [];

    if (value.price > value.mrp) {
      businessErrors.push({
        field: 'price',
        message: 'Price must be less than or equal to MRP',
        value: value.price
      });
    }

    if (businessErrors.length > 0) {
      result.errors = businessErrors;
    } else {
      result.isValid = true;
      result.product = value;
    }
  }

  if (rowNumber && result.errors.length > 0) {
    result.errors = result.errors.map(error => ({
      ...error,
      row: rowNumber
    }));
  }

  return result;
};

const validateSearchParams = (query) => {
  const errors = [];

  if (query.minPrice && isNaN(parseFloat(query.minPrice))) {
    errors.push('minPrice must be a valid number');
  }

  if (query.maxPrice && isNaN(parseFloat(query.maxPrice))) {
    errors.push('maxPrice must be a valid number');
  }

  if (query.minPrice && query.maxPrice && 
      parseFloat(query.minPrice) > parseFloat(query.maxPrice)) {
    errors.push('minPrice cannot be greater than maxPrice');
  }

  if (query.page && (!Number.isInteger(parseInt(query.page)) || parseInt(query.page) < 1)) {
    errors.push('page must be a positive integer');
  }

  if (query.limit && (!Number.isInteger(parseInt(query.limit)) || parseInt(query.limit) < 1)) {
    errors.push('limit must be a positive integer');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

module.exports = {
  validateProduct,
  validateSearchParams
};