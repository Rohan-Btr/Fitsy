const Product = require('../models/Product');
const mongoose = require('mongoose');

const isDbReady = () => mongoose.connection.readyState === 1;

// Deduplicated catalog synced 1:1 with local studio photography assets
let memoryProducts = [
  {
    _id: 'prod_001',
    id: 1,
    name: 'Minimal Charcoal Wool Coat',
    price: 186,
    rating: 4.9,
    category: 'Outerwear',
    vtoType: 'upper-body',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    inventory: 25,
    description: 'Double-faced virgin wool overcoat with hand-finished lapels and balanced shoulder drape.',
    badge: 'Signature',
    accent: 'Double-faced virgin wool',
    image: '/src/assets/products/minimal-wool-coat.png',
  },
  {
    _id: 'prod_002',
    id: 2,
    name: 'Contour Denim Trucker Jacket',
    price: 92,
    rating: 4.7,
    category: 'Outerwear',
    vtoType: 'upper-body',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    inventory: 45,
    description: 'Structured selvedge utility jacket crafted from heavyweight indigo denim with custom hardware.',
    badge: 'Best Seller',
    accent: 'Structured selvedge utility',
    image: '/src/assets/products/contour-denim-jacket.png',
  },
  {
    _id: 'prod_003',
    id: 3,
    name: 'Atelier Tailored Suiting Ensemble',
    price: 265,
    rating: 4.8,
    category: 'Outerwear',
    vtoType: 'upper-body',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    inventory: 18,
    description: 'Architectural shoulder drape suiting layered with crisp studio shirting.',
    badge: 'Runway Edit',
    accent: 'Architectural shoulder drape',
    image: '/src/assets/images/editorial_tailoring_showcase_1796734301615.jpg',
  },
  {
    _id: 'prod_004',
    id: 4,
    name: 'Classic Minimal White T-Shirt',
    price: 45,
    rating: 4.9,
    category: 'Tops',
    vtoType: 'upper-body',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    inventory: 85,
    description: '280gsm organic combed cotton crewneck cut for a clean boxy silhouette.',
    badge: 'Essential',
    accent: '280gsm organic combed cotton',
    image: '/src/assets/products/classic-white-tshirt.png',
  },
  {
    _id: 'prod_005',
    id: 5,
    name: 'Studio Linen Button Shirt',
    price: 68,
    rating: 4.8,
    category: 'Tops',
    vtoType: 'upper-body',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    inventory: 54,
    description: 'Breathable Belgian flax overshirt with mother-of-pearl buttons.',
    badge: 'New In',
    accent: 'Breathable Belgian flax',
    image: '/src/assets/products/studio-linen-shirt.png',
  },
  {
    _id: 'prod_006',
    id: 6,
    name: 'Oatmeal Cashmere Ribbed Knit',
    price: 185,
    rating: 4.9,
    category: 'Tops',
    vtoType: 'upper-body',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    inventory: 22,
    description: 'Grade-A Mongolian cashmere ribbed crewneck with reinforced collar.',
    badge: 'Atelier Knit',
    accent: 'Grade-A Mongolian cashmere',
    image: '/src/assets/images/product_cashmere_sweater_1796735948357.jpg',
  },
  {
    _id: 'prod_007',
    id: 7,
    name: 'Classic Indigo Denim Jeans',
    price: 110,
    rating: 4.8,
    category: 'Bottoms',
    vtoType: 'lower-body',
    sizes: ['26', '28', '30', '32', '34'],
    inventory: 62,
    description: 'Straight selvedge leg jeans engineered from rinsed Japanese indigo denim.',
    badge: 'Core',
    accent: 'Straight selvedge leg',
    image: '/src/assets/products/classic-blue-jeans.png',
  },
  {
    _id: 'prod_008',
    id: 8,
    name: 'Wide-Leg Pleated Trousers',
    price: 145,
    rating: 4.8,
    category: 'Bottoms',
    vtoType: 'lower-body',
    sizes: ['26', '28', '30', '32', '34'],
    inventory: 34,
    description: 'Double-pleat charcoal Italian wool trousers with clean drape and crisp crease.',
    badge: 'Tailored',
    accent: 'Double-pleat Italian wool',
    image: '/src/assets/images/product_tailored_trousers_1796735946334.jpg',
  },
  {
    _id: 'prod_009',
    id: 9,
    name: 'Emerald Silk Bias-Cut Midi Dress',
    price: 210,
    rating: 4.9,
    category: 'Dresses',
    vtoType: 'upper-body',
    sizes: ['XS', 'S', 'M', 'L'],
    inventory: 19,
    description: '19mm mulberry silk satin dress cut on the bias for fluid movement.',
    badge: 'Evening Edit',
    accent: '19mm mulberry silk satin',
    image: '/src/assets/products/silk-midi-dress.png',
  },
  {
    _id: 'prod_010',
    id: 10,
    name: 'Aero Nappa Leather Sneakers',
    price: 220,
    rating: 4.9,
    category: 'Shoes',
    vtoType: 'feet',
    sizes: ['7', '8', '9', '10', '11'],
    inventory: 28,
    description: 'Italian calfskin low-top sneakers with tonal suede contrast heel tab.',
    badge: 'Limited Run',
    accent: 'Italian calfskin low-top',
    image: '/src/assets/images/product_footwear_sneakers_1796734302969.jpg',
  },
  {
    _id: 'prod_011',
    id: 11,
    name: 'Midnight Black Wayfarers',
    price: 126,
    rating: 4.8,
    category: 'Glasses',
    vtoType: 'face',
    sizes: ['One Size'],
    inventory: 48,
    description: 'Hand-polished acetate sunglasses with UV400 polarized charcoal lenses.',
    badge: 'AR Ready',
    accent: 'Polarized UV400 acetate',
    tryOn: { overlayKey: 'wayfarer', widthMultiplier: 1.12, bridgeOffsetY: 0 },
    image: '/src/assets/products/midnight-black-wayfarers.jpg',
  },
  {
    _id: 'prod_012',
    id: 12,
    name: 'Brushed Titanium Aviators',
    price: 149,
    rating: 4.8,
    category: 'Glasses',
    vtoType: 'face',
    sizes: ['One Size'],
    inventory: 36,
    description: 'Featherweight titanium wire aviators with smoky gradient lenses.',
    badge: 'AR Ready',
    accent: 'Featherweight titanium wire',
    tryOn: { overlayKey: 'aviator', widthMultiplier: 1.18, bridgeOffsetY: -0.01 },
    image: '/src/assets/images/product_aviator_eyewear_1796735946753.jpg',
  },
  {
    _id: 'prod_013',
    id: 13,
    name: 'Architect Tortoise Optical Frames',
    price: 142,
    rating: 4.7,
    category: 'Glasses',
    vtoType: 'face',
    sizes: ['One Size'],
    inventory: 31,
    description: 'Sculpted Japanese tortoise acetate optical frames with blue-light filter.',
    badge: 'AR Ready',
    accent: 'Sculpted Japanese acetate',
    tryOn: { overlayKey: 'square', widthMultiplier: 1.1, bridgeOffsetY: 0 },
    image: '/src/assets/images/product_square_optical_1796735947482.jpg',
  },
  {
    _id: 'prod_014',
    id: 14,
    name: 'Obsidian Calfskin Tote',
    price: 395,
    rating: 4.9,
    category: 'Accessories',
    vtoType: 'accessories',
    sizes: ['One Size'],
    inventory: 16,
    description: 'Structured matte calfskin leather tote with brushed palladium buckles.',
    badge: 'Signature',
    accent: 'Full-grain leather & palladium',
    image: '/src/assets/images/product_obsidian_tote_1796735947253.jpg',
  },
  {
    _id: 'prod_015',
    id: 15,
    name: 'Aero Carry Backpack',
    price: 138,
    rating: 4.7,
    category: 'Accessories',
    vtoType: 'accessories',
    sizes: ['One Size'],
    inventory: 40,
    description: 'Water-resistant ballistic nylon commuter backpack with padded laptop sleeve.',
    badge: 'Commute',
    accent: 'Ballistic nylon commuter pack',
    image: '/src/assets/products/aero-carry-backpack.jpg',
  },
  {
    _id: 'prod_016',
    id: 16,
    name: 'Woven Summer Hat',
    price: 38,
    rating: 4.5,
    category: 'Accessories',
    vtoType: 'accessories',
    sizes: ['One Size'],
    inventory: 33,
    description: 'Hand-braided natural raffia sun hat with subtle stitched trim.',
    badge: 'Seasonal',
    accent: 'Hand-braided raffia weave',
    image: '/src/assets/products/woven-summer-hat.jpg',
  },
  {
    _id: 'prod_017',
    id: 17,
    name: 'Gold Layered Necklace',
    price: 52,
    rating: 4.7,
    category: 'Jewelry',
    vtoType: 'neck',
    sizes: ['One Size'],
    inventory: 42,
    description: '18k gold vermeil layered chain necklace engineered for effortless stacking.',
    badge: 'Bestseller',
    accent: '18k gold plated chain duo',
    image: '/src/assets/products/gold-layered-necklace.jpg',
  },
  {
    _id: 'prod_018',
    id: 18,
    name: 'Glass Glow Highlighter',
    price: 29,
    rating: 4.6,
    category: 'Makeup',
    vtoType: 'face',
    sizes: ['Standard'],
    inventory: 64,
    description: 'Weightless luminous balm delivering subtle glass-skin reflection.',
    badge: 'Atelier Beauty',
    accent: 'Weightless luminous balm',
    image: '/src/assets/products/glass-glow-highlighter.jpg',
  },
  {
    _id: 'prod_019',
    id: 19,
    name: 'Mocha Lip Sculpt',
    price: 26,
    rating: 4.5,
    category: 'Makeup',
    vtoType: 'face',
    sizes: ['Standard'],
    inventory: 70,
    description: 'Velvet contour lip tint with buildable neutral espresso pigment.',
    badge: 'Neutral Edit',
    accent: 'Velvet contour lip tint',
    image: '/src/assets/products/mocha-lip-sculpt.jpg',
  },
  {
    _id: 'prod_020',
    id: 20,
    name: 'Cream Veil Concealer',
    price: 27,
    rating: 4.5,
    category: 'Makeup',
    vtoType: 'face',
    sizes: ['Standard'],
    inventory: 58,
    description: 'Lightweight crease-resistant concealer with a satin skin finish.',
    badge: 'Everyday',
    accent: 'Buildable satin finish',
    image: '/src/assets/products/cream-veil-concealer.jpg',
  },
];

const getProducts = async (req, res) => {
  if (isDbReady()) {
    try {
      const products = await Product.find({});
      if (products && products.length > 0) {
        return res.json({ products, total: products.length });
      }
    } catch (error) {
      console.warn('[DB Error during getProducts, using memory store]:', error.message);
    }
  }

  return res.json({ products: memoryProducts, total: memoryProducts.length });
};

const getProductById = async (req, res) => {
  const targetId = String(req.params.id);

  if (isDbReady()) {
    try {
      const product = await Product.findById(targetId);
      if (product) {
        return res.json({ product });
      }
    } catch {
      // Check memory store
    }
  }

  const memProduct = memoryProducts.find(
    (p) => String(p._id) === targetId || String(p.id) === targetId
  );
  if (memProduct) {
    return res.json({ product: memProduct });
  }

  return res.status(404).json({ message: 'Product not found' });
};

const { isValidImageUrl } = require('../utils/authSecurity');

const findProductRecord = async (productId) => {
  const targetId = String(productId || '').trim();
  if (!targetId) return null;

  if (isDbReady()) {
    try {
      const dbProd = await Product.findById(targetId);
      if (dbProd) return dbProd;
    } catch {
      // Fallback to memory catalog
    }
  }

  return (
    memoryProducts.find((p) => String(p._id) === targetId || String(p.id) === targetId) || null
  );
};

const createProduct = async (req, res) => {
  const body = req.body || {};
  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
  const price = Number(body.price);
  const inventory = Number(body.inventory ?? 25);

  if (!name) {
    return res.status(400).json({ message: 'Product name is required.' });
  }
  if (!Number.isFinite(price) || price <= 0 || price > 100000) {
    return res.status(400).json({ message: 'Valid positive price is required.' });
  }
  if (!Number.isInteger(inventory) || inventory < 0 || inventory > 100000) {
    return res.status(400).json({ message: 'Inventory must be a non-negative integer.' });
  }
  if (body.image && !isValidImageUrl(body.image)) {
    return res.status(400).json({ message: 'Invalid image URL or unsupported format.' });
  }

  const productData = {
    name,
    price: Number(price.toFixed(2)),
    category: typeof body.category === 'string' ? body.category.trim().slice(0, 60) : 'Outerwear',
    vtoType: typeof body.vtoType === 'string' ? body.vtoType.trim().slice(0, 40) : 'upper-body',
    inventory,
    sizes:
      Array.isArray(body.sizes) && body.sizes.length
        ? body.sizes.slice(0, 10).map((s) => String(s).slice(0, 16))
        : ['XS', 'S', 'M', 'L', 'XL'],
    description:
      typeof body.description === 'string' && body.description.trim()
        ? body.description.trim().slice(0, 800)
        : 'Tailored studio silhouette calibrated for virtual try-on.',
    badge: typeof body.badge === 'string' ? body.badge.trim().slice(0, 40) : 'New Arrival',
    accent: typeof body.accent === 'string' ? body.accent.trim().slice(0, 80) : 'Studio Release',
    image: body.image ? String(body.image).trim() : '/src/assets/products/minimal-wool-coat.png',
    rating: Number(body.rating) || 4.8,
  };

  if (isDbReady()) {
    try {
      const product = new Product(productData);
      const createdProduct = await product.save();
      return res.status(201).json(createdProduct);
    } catch (error) {
      console.warn('[DB Error during createProduct, using memory store]:', error.message);
    }
  }

  const newMemProd = {
    ...productData,
    _id: `prod_${Date.now()}`,
    id: Date.now(),
    createdAt: new Date().toISOString(),
  };
  memoryProducts.unshift(newMemProd);
  return res.status(201).json(newMemProd);
};

const updateProduct = async (req, res) => {
  const targetId = String(req.params.id);
  const body = req.body || {};

  if (body.image !== undefined && body.image !== '' && !isValidImageUrl(body.image)) {
    return res.status(400).json({ message: 'Invalid image URL or unsupported format.' });
  }
  if (body.price !== undefined) {
    const p = Number(body.price);
    if (!Number.isFinite(p) || p <= 0 || p > 100000) {
      return res.status(400).json({ message: 'Valid positive price is required.' });
    }
  }

  const allowedUpdates = {};
  if (typeof body.name === 'string' && body.name.trim()) allowedUpdates.name = body.name.trim().slice(0, 120);
  if (body.price !== undefined) allowedUpdates.price = Number(Number(body.price).toFixed(2));
  if (typeof body.category === 'string') allowedUpdates.category = body.category.trim().slice(0, 60);
  if (typeof body.vtoType === 'string') allowedUpdates.vtoType = body.vtoType.trim().slice(0, 40);
  if (body.inventory !== undefined && Number.isInteger(Number(body.inventory)) && Number(body.inventory) >= 0) {
    allowedUpdates.inventory = Number(body.inventory);
  }
  if (typeof body.description === 'string') allowedUpdates.description = body.description.trim().slice(0, 800);
  if (typeof body.badge === 'string') allowedUpdates.badge = body.badge.trim().slice(0, 40);
  if (typeof body.image === 'string' && body.image.trim()) allowedUpdates.image = body.image.trim();

  if (isDbReady()) {
    try {
      const product = await Product.findById(targetId);
      if (product) {
        Object.assign(product, allowedUpdates);
        const updatedProduct = await product.save();
        return res.json(updatedProduct);
      }
    } catch (error) {
      console.warn('[DB Error during updateProduct, using memory store]:', error.message);
    }
  }

  const memIdx = memoryProducts.findIndex(
    (p) => String(p._id) === targetId || String(p.id) === targetId
  );
  if (memIdx !== -1) {
    memoryProducts[memIdx] = { ...memoryProducts[memIdx], ...allowedUpdates };
    return res.json(memoryProducts[memIdx]);
  }

  return res.status(404).json({ message: 'Product not found' });
};

const deleteProduct = async (req, res) => {
  const targetId = String(req.params.id);

  if (isDbReady()) {
    try {
      const product = await Product.findById(targetId);
      if (product) {
        await Product.deleteOne({ _id: product._id });
        return res.json({ message: 'Product removed successfully', id: targetId });
      }
    } catch (error) {
      console.warn('[DB Error during deleteProduct, using memory store]:', error.message);
    }
  }

  const beforeLen = memoryProducts.length;
  memoryProducts = memoryProducts.filter(
    (p) => String(p._id) !== targetId && String(p.id) !== targetId
  );

  if (memoryProducts.length === beforeLen) {
    return res.status(404).json({ message: 'Product not found' });
  }

  return res.json({ message: 'Product removed successfully', id: targetId });
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  findProductRecord,
};