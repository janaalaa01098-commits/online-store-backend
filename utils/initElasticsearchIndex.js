

// const client = require('../config/elasticsearch');


// async function initIndexes() {
//   try {
//     const exists = await client.indices.exists({ index: 'products' });
//     if (!exists) {
//       await client.indices.create({
//         index: 'products',
//         body: {
//           mappings: {
//             properties: {
//               name: { type: 'text' },
//               description: { type: 'text' },
//               brand: { type: 'keyword' },
//               category: { type: 'keyword' },
//               price: { type: 'float' }
//             }
//           }
//         }
//       });
//       console.log('Elasticsearch index created.');
//     } else {
//       console.log('Elasticsearch index already exists.');
//     }
//   } catch (error) {
//     console.error('Failed to connect to Elasticsearch:', error.message);
//   }
// }

// module.exports = initIndexes;




















// // const initIndexes = async () => {
// //   const indices = [
// //     {
// //       name: 'products',
// //       mappings: {
// //         properties: {
// //           name: { type: 'text' },
// //           brand: { type: 'text' },
// //           model: { type: 'text' },
// //           color: { type: 'text' },
// //           size: { type: 'keyword' },
// //           type: { type: 'text' },
// //           description: { type: 'text' },
// //           status: { type: 'keyword' },
// //           categories_id: { type: 'integer' },
// //           price: { type: 'float' },
// //           stock_quantity: { type: 'integer' }
// //         }
// //       }
// //     },
// //     {
// //       name: 'categories',
// //       mappings: {
// //         properties: {
// //           name_en: { type: 'text' },
// //           name_ar: { type: 'text' },
// //           parent_id: { type: 'integer' }
// //         }
// //       }
// //     }
// //   ];

// //   for (const index of indices) {
// //     const exists = await client.indices.exists({ index: index.name });
// //     if (!exists) {
// //       await client.indices.create({
// //         index: index.name,
// //         body: { mappings: index.mappings }
// //       });
// //       console.log(`Created index: ${index.name}`);
// //     }
// //   }
// // };

// // module.exports = initIndexes;
