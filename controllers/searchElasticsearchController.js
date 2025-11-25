
// const client = require('../config/elasticsearch');

// const searchAll = async (req, res) => {
//   const { keyword } = req.query;
//   if (!keyword) return res.status(400).json({ error: 'Keyword is required' });

//   try {
//     const results = await client.search({
//       index: ['products', 'categories'],
//       body: {
//         query: {
//           multi_match: {
//             query: keyword,
//             fields: ['name^3', 'brand', 'model', 'description', 'name_en', 'name_ar'],
//             fuzziness: 'AUTO'
//           }
//         }
//       }
//     });

//     res.json({ results: results.hits.hits });
//   } catch (err) {
//     console.error('ElasticSearch error:', err);
//     res.status(500).json({ error: 'Search error' });
//   }
// };

// module.exports = {
//   searchAll
// };