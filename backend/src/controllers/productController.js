const { Product } = require('../models/Product');
const { Op } = require('sequelize');
const csvParser = require('../utils/csvParser');
const validator = require('../utils/validator');

const uploadCSV = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        error: 'No file uploaded',
        message: 'Please upload a CSV file' 
      });
    }

    const filePath = req.file.path;
    const parsedData = await csvParser.parseCSV(filePath);
    
    if (parsedData.length === 0) {
      return res.status(400).json({ 
        error: 'Empty file',
        message: 'The uploaded CSV file is empty' 
      });
    }

    const validProducts = [];
    const failedProducts = [];

    for (let i = 0; i < parsedData.length; i++) {
      const product = parsedData[i];
      const validationResult = validator.validateProduct(product, i + 1);
      
      if (validationResult.isValid) {
        validProducts.push(validationResult.product);
      } else {
        failedProducts.push({
          row: i + 1,
          data: product,
          errors: validationResult.errors
        });
      }
    }

    let storedCount = 0;
    const duplicateSkus = [];

    for (const product of validProducts) {
      try {
        await Product.create(product);
        storedCount++;
      } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
          duplicateSkus.push(product.sku);
        }
      }
    }

    const response = {
      stored: storedCount,
      failed: failedProducts
    };

    if (duplicateSkus.length > 0) {
      response.duplicates = duplicateSkus;
    }

    res.status(200).json(response);

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to process CSV file'
    });
  }
};

const getAllProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const { count, rows: products } = await Product.findAndCountAll({
      offset: offset,
      limit: limit,
      order: [['createdAt', 'DESC']]
    });

    const totalPages = Math.ceil(count / limit);

    res.status(200).json({
      products,
      pagination: {
        currentPage: page,
        totalPages,
        totalProducts: count,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve products'
    });
  }
};

const searchProducts = async (req, res) => {
  try {
    const { brand, color, minPrice, maxPrice, page = 1, limit = 10 } = req.query;
    
    const where = {};
    
    if (brand) {
      where.brand = { [Op.like]: `%${brand}%` };
    }
    
    if (color) {
      where.color = { [Op.like]: `%${color}%` };
    }
    
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price[Op.gte] = parseFloat(minPrice);
      if (maxPrice) where.price[Op.lte] = parseFloat(maxPrice);
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows: products } = await Product.findAndCountAll({
      where,
      offset: offset,
      limit: parseInt(limit),
      order: [['createdAt', 'DESC']]
    });

    const totalPages = Math.ceil(count / parseInt(limit));

    res.status(200).json({
      products,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalProducts: count,
        hasNext: parseInt(page) < totalPages,
        hasPrev: parseInt(page) > 1
      },
      filters: { brand, color, minPrice, maxPrice }
    });

  } catch (error) {
    console.error('Search products error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to search products'
    });
  }
};

const getProductBySku = async (req, res) => {
  try {
    const { sku } = req.params;
    const product = await Product.findOne({ where: { sku } });

    if (!product) {
      return res.status(404).json({
        error: 'Product not found',
        message: `No product found with SKU: ${sku}`
      });
    }

    res.status(200).json(product);

  } catch (error) {
    console.error('Get product by SKU error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve product'
    });
  }
};

module.exports = {
  uploadCSV,
  getAllProducts,
  searchProducts,
  getProductBySku
};