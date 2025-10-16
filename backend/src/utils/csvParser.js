const fs = require('fs');
const csv = require('csv-parser');

const parseCSV = (filePath) => {
  return new Promise((resolve, reject) => {
    const results = [];
    
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => {
        const cleanedData = {};
        Object.keys(data).forEach(key => {
          const cleanKey = key.trim().toLowerCase();
          const value = data[key].trim();
          
          switch (cleanKey) {
            case 'sku':
            case 'product_code':
            case 'item_code':
              cleanedData.sku = value;
              break;
            case 'name':
            case 'product_name':
            case 'title':
              cleanedData.name = value;
              break;
            case 'brand':
            case 'manufacturer':
              cleanedData.brand = value;
              break;
            case 'color':
            case 'colour':
              cleanedData.color = value;
              break;
            case 'size':
              cleanedData.size = value;
              break;
            case 'mrp':
            case 'max_retail_price':
            case 'list_price':
              cleanedData.mrp = parseFloat(value) || 0;
              break;
            case 'price':
            case 'selling_price':
            case 'sale_price':
              cleanedData.price = parseFloat(value) || 0;
              break;
            case 'quantity':
            case 'stock':
            case 'inventory':
              cleanedData.quantity = parseInt(value) || 0;
              break;
            default:
              cleanedData[cleanKey] = value;
          }
        });
        
        results.push(cleanedData);
      })
      .on('end', () => {
        fs.unlink(filePath, (err) => {
          if (err) console.error('Error deleting file:', err);
        });
        resolve(results);
      })
      .on('error', (error) => {
        reject(error);
      });
  });
};

module.exports = {
  parseCSV
};