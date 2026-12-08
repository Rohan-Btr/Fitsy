const Wishlist = require('../models/Wishlist');
const mongoose = require('mongoose');
const { findProductRecord } = require('./productController');

const isDbReady = () => mongoose.connection.readyState === 1;
const memoryWishlists = new Map();

const getOrCreateWishlist = async (userId) => {
  let wishlist = await Wishlist.findOne({ user: userId }).populate('items.productId');
  if (!wishlist) {
    wishlist = await Wishlist.create({ user: userId, items: [] });
  }
  return wishlist;
};

const formatWishlistItems = (wishlist) => {
  return wishlist.items
    .filter((item) => item.productId != null)
    .map((item) => {
      const isPopulated = item.productId && typeof item.productId === 'object' && item.productId.name;
      return {
        productId: isPopulated ? String(item.productId._id) : String(item.productId),
        name: isPopulated ? item.productId.name : item.name || '',
        price: isPopulated ? item.productId.price : item.price || 0,
        image: isPopulated ? item.productId.image : item.image || '',
        category: isPopulated ? item.productId.category : item.category || '',
      };
    });
};

// @desc    Get signed-in user wishlist
// @route   GET /api/wishlist
// @access  Private
const getWishlist = async (req, res) => {
  const userKey = String(req.user._id);
  if (isDbReady()) {
    try {
      const wishlist = await getOrCreateWishlist(req.user._id);
      return res.json({ items: formatWishlistItems(wishlist) });
    } catch (error) {
      console.warn('[DB Error during getWishlist, using memory wishlist]:', error.message);
    }
  }

  return res.json({ items: memoryWishlists.get(userKey) || [] });
};

// @desc    Toggle item in signed-in user wishlist
// @route   POST /api/wishlist/toggle
// @access  Private
const toggleWishlist = async (req, res) => {
  const { productId } = req.body || {};

  if (!productId) {
    return res.status(400).json({ message: 'productId is required' });
  }

  const catalogProduct = await findProductRecord(productId);
  if (!catalogProduct) {
    return res.status(404).json({ message: 'Product not found in catalog.' });
  }

  if (isDbReady()) {
    try {
      const resolvedProdId = String(catalogProduct._id || productId);
      let wishlist = await Wishlist.findOne({ user: req.user._id });
      let added = false;

      if (!wishlist) {
        wishlist = await Wishlist.create({
          user: req.user._id,
          items: [{ productId: resolvedProdId }],
        });
        added = true;
      } else {
        const itemIndex = wishlist.items.findIndex((item) => item.productId.toString() === resolvedProdId);
        if (itemIndex >= 0) {
          wishlist.items.splice(itemIndex, 1);
          added = false;
        } else {
          wishlist.items.push({ productId: resolvedProdId });
          added = true;
        }
        await wishlist.save();
      }

      await wishlist.populate('items.productId');
      return res.json({ items: formatWishlistItems(wishlist), added });
    } catch (error) {
      console.warn('[DB Error during toggleWishlist, using memory wishlist]:', error.message);
    }
  }

  const userKey = String(req.user._id);
  const current = [...(memoryWishlists.get(userKey) || [])];
  const canonicalId = String(catalogProduct.id || catalogProduct._id);
  const existingIdx = current.findIndex(
    (i) => String(i.productId) === canonicalId || String(i.productId) === String(productId)
  );

  let added = false;
  if (existingIdx >= 0) {
    current.splice(existingIdx, 1);
    added = false;
  } else {
    current.push({
      productId: catalogProduct.id || catalogProduct._id,
      name: catalogProduct.name,
      price: Number(catalogProduct.price),
      image: catalogProduct.image,
      category: catalogProduct.category || 'Apparel',
      description: catalogProduct.description || catalogProduct.accent || 'Tailored atelier piece',
      vtoType: catalogProduct.vtoType || 'upper-body',
    });
    added = true;
  }

  memoryWishlists.set(userKey, current);
  return res.json({ items: current, added });
};

module.exports = {
  getWishlist,
  toggleWishlist,
};
