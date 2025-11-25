const db = require('../config/db');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config(); // For BACKEND_URL

// Ensure upload directory exists
const UPLOAD_FOLDER = path.join(__dirname, '../upload/product');
if (!fs.existsSync(UPLOAD_FOLDER)) {
  fs.mkdirSync(UPLOAD_FOLDER, { recursive: true });
}

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_FOLDER);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${file.fieldname}-${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});
const upload = multer({ storage }).fields([{ name: 'images', maxCount: 10 }]);




const createProduct = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      console.error('Upload error:', err);
      return res.status(500).json({ error: 'Image upload failed', detail: err.message });
    }

    try {
      const {
        categories_id, name, brand, model, color,
        stock_quantity, price, size, type,
        description, status
      } = req.body;

      // Insert product
      const [result] = await db.query(
        `INSERT INTO product 
        (categories_id, name, brand, model, color, stock_quantity, price, size, type, description, status, create_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [categories_id, name, brand, model, color, stock_quantity, price, size, type, description, status]
      );
      const productId = result.insertId;

      const uploadedImages = req.files?.images || [];
      const imageUrls = [];

      // Save images to DB and build URLs
      for (const file of uploadedImages) {
        const relativePath = `${process.env.BACKEND_URL}/upload/product/${file.filename}`;
        await db.query(
          `INSERT INTO product_images (product_id, name, path, uploaded_at) VALUES (?, ?, ?, NOW())`,
          [productId, file.originalname, relativePath]
        );

        imageUrls.push({
          name: file.originalname,
          path: relativePath,
          url: `${process.env.BACKEND_URL}/upload/product/${path.basename(file.path)}`
        });
      }

      // Respond with image info and product ID
      res.status(201).json({
        message: 'Product created successfully',
        product_id: productId,
        images: imageUrls
      });

    } catch (err) {
      console.error('Create product error:', err);
      res.status(500).json({ error: 'Server error' });
    }
  });
};

// const getProducts = async (req, res) => {
//   try {
//     const [products] = await db.query('SELECT * FROM product');

//     for (const product of products) {
//       const [images] = await db.query(
//         'SELECT name, path FROM product_images WHERE product_id = ?',
//         [product.product_id]
//       );
//       product.images = images;
//     }

//     res.json(products);
//   } catch (err) {
//     console.error('Get products error:', err);
//     res.status(500).json({ error: 'Server error' });
//   }
// };


// const getProducts = async (req, res) => {
//   try {
//     const [products] = await db.query(`SELECT * FROM product`);
//     if (products.length === 0) return res.json([]);

//     const productIds = products.map(p => p.product_id);
//     const [images] = await db.query(`SELECT * FROM product_images WHERE product_id IN (?)`, [productIds]);

//     const productsWithImages = products.map(product => {
//       const productImages = images.filter(img => img.product_id === product.product_id);
//       const enrichedImages = productImages.map(img => ({
//         ...img,
//         url: constructImageUrl(img.path)
//       }));

//       return {
//         ...product,
//         images: enrichedImages
//       };
//     });

//     res.json(productsWithImages);
//   } catch (err) {
//     console.error('Get products error:', err);
//     res.status(500).json({ error: 'Server error' });
//   }
// };


const getProducts = async (req, res) => {
  try {
    const [products] = await db.query(`
      SELECT 
        p.*, 
        c.name_en AS category_name_en, 
        c.name_ar AS category_name_ar
      FROM 
        product p
      JOIN 
        categories c ON p.categories_id = c.categories_id
    `);

    for (const product of products) {
      const [images] = await db.query(
        'SELECT name, path FROM product_images WHERE product_id = ?',
        [product.product_id]
      );
      product.images = images;

      // ممكن تمسح الحقل ده لو مش عايز يظهر
      delete product.categories_id;
    }

    res.json(products);
  } catch (err) {
    console.error('Get products error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};





const getProductById = async (req, res) => {
  const { product_id } = req.params;

  try {
    const [[product]] = await db.query('SELECT * FROM product WHERE product_id = ?', [product_id]);

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const [images] = await db.query(
      'SELECT name, path FROM product_images WHERE product_id = ?',
      [product.product_id]
    );
    product.images = images;

    res.json(product);
  } catch (err) {
    console.error('Get product by ID error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};


// const getProductById = async (req, res) => {
//   try {
//     const [products] = await db.query(`SELECT * FROM product WHERE product_id = ?`, [req.params.id]);
//     if (products.length === 0) return res.status(404).json({ error: 'Product not found' });

//     const product = products[0];
//     const [images] = await db.query(`SELECT * FROM product_images WHERE product_id = ?`, [req.params.id]);
//     const enrichedImages = images.map(img => ({
//       ...img,
//       url: constructImageUrl(img.path)
//     }));

//     product.images = enrichedImages;

//     res.json(product);
//   } catch (err) {
//     console.error('Get product by ID error:', err);
//     res.status(500).json({ error: 'Server error' });
//   }
// };

const updateProduct = async (req, res) => {
  const { product_id } = req.params;

  upload(req, res, async (err) => {
    if (err) {
      console.error('Upload error:', err);
      return res.status(500).json({ error: 'Image upload failed', detail: err.message });
    }

    try {
      const {
        categories_id, name, brand, model, color,
        stock_quantity, price, size, type,
        description, status
      } = req.body;

      await db.query(
        `UPDATE product SET categories_id=?, name=?, brand=?, model=?, color=?, stock_quantity=?, price=?, size=?, type=?, description=?, status=?, updated_at=NOW()
        WHERE product_id = ?`,
        [categories_id, name, brand, model, color, stock_quantity, price, size, type, description, status, product_id]
      );

      // Handle deleting images if requested
      if (req.body.remove_images) {
        let imagesToRemove;
        try {
          imagesToRemove = JSON.parse(req.body.remove_images);
        } catch (e) {
          imagesToRemove = [];
        }
        if (Array.isArray(imagesToRemove) && imagesToRemove.length) {
          for (const imgPath of imagesToRemove) {
            // remove DB record
            await db.query(`DELETE FROM product_images WHERE path = ?`, [imgPath]);
            // remove file on disk
            const fileDiskPath = path.join(__dirname, '..', imgPath.replace(process.env.BACKEND_URL, '.'));
            if (fs.existsSync(fileDiskPath)) {
              try { fs.unlinkSync(fileDiskPath); } catch(err) { console.error('Failed unlink', err);}            
            }
          }
        }
      }

      // Optional: Save new images
      const uploadedImages = req.files?.images || [];
      for (const file of uploadedImages) {
        const relativePath = `${process.env.BACKEND_URL}/upload/product/${file.filename}`;
        await db.query(
          `INSERT INTO product_images (product_id, name, path, uploaded_at) VALUES (?, ?, ?, NOW())`,
          [product_id, file.originalname, relativePath]
        );
      }

      res.json({ message: 'Product updated successfully' });

    } catch (err) {
      console.error('Update product error:', err);
      res.status(500).json({ error: 'Server error' });
    }
  });
};


// const updateProduct = async (req, res) => {
//   upload(req, res, async (err) => {
//     if (err) {
//       console.error('Upload error during update:', err);
//       return res.status(500).json({ error: 'Image upload failed' });
//     }

//     try {
//       const {
//         categories_id, name, brand, model, color,
//         stock_quantity, price, size, type,
//         description, status
//       } = req.body;

//       await db.query(
//         `UPDATE product SET 
//           categories_id = ?, name = ?, brand = ?, model = ?, color = ?, 
//           stock_quantity = ?, price = ?, size = ?, type = ?, 
//           description = ?, status = ?, updated_at = NOW()
//         WHERE product_id = ?`,
//         [categories_id, name, brand, model, color, stock_quantity, price, size, type, description, status, req.params.id]
//       );

//       if (req.files && req.files.length > 0) {
//         const imageQueries = req.files.map(file => {
//           const imagePath = `/upload/${file.filename}`;
//           return db.query(
//             `INSERT INTO product_images (product_id, name, path, uploaded_at) VALUES (?, ?, ?, NOW())`,
//             [req.params.id, file.originalname, imagePath]
//           );
//         });
//         await Promise.all(imageQueries);
//       }

//       res.json({ message: 'Product updated' });
//     } catch (err) {
//       console.error('Update product error:', err);
//       res.status(500).json({ error: 'Server error' });
//     }
//   });
// };

const deleteProduct = async (req, res) => {
  const { product_id } = req.params;

  try {
    // Get image filenames to delete from disk
    const [images] = await db.query('SELECT path FROM product_images WHERE product_id = ?', [product_id]);
    for (const img of images) {
      const filepath = path.join(__dirname, '..', img.path.replace(process.env.BACKEND_URL, '.'));
      if (fs.existsSync(filepath)) {
        fs.unlinkSync(filepath);
      }
    }

    // Delete image records
    await db.query('DELETE FROM product_images WHERE product_id = ?', [product_id]);

    // Delete product
    const [result] = await db.query('DELETE FROM product WHERE product_id = ?', [product_id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({ message: 'Product deleted successfully' });

  } catch (err) {
    console.error('Delete product error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};


// const deleteProduct = async (req, res) => {
//   try {
//     await db.query(`DELETE FROM product_images WHERE product_id = ?`, [req.params.id]);
//     await db.query(`DELETE FROM product WHERE product_id = ?`, [req.params.id]);

//     res.json({ message: 'Product deleted' });
//   } catch (err) {
//     console.error('Delete product error:', err);
//     res.status(500).json({ error: 'Server error' });
//   }
// };

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct
};
