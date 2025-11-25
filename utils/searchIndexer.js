
// const client = require('../config/elasticsearch');

// const indexProduct = async (product) => {
//   await client.index({
//     index: 'products',
//     id: product.product_id.toString(),
//     body: {
//       name: product.name,
//       brand: product.brand,
//       model: product.model,
//       color: product.color,
//       size: product.size,
//       type: product.type,
//       description: product.description,
//       status: product.status,
//       categories_id: product.categories_id,
//       price: product.price,
//       stock_quantity: product.stock_quantity
//     }
//   });
// };

// const indexCategory = async (category) => {
//   await client.index({
//     index: 'categories',
//     id: category.categories_id.toString(),
//     body: {
//       name_en: category.name_en,
//       name_ar: category.name_ar,
//       parent_id: category.parent_id
//     }
//   });
// };

// module.exports = {
//   indexProduct,
//   indexCategory
// };
