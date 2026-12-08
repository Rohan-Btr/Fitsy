const Cart = require('../models/Cart');
const mongoose = require('mongoose');
const { findProductRecord } = require('./productController');

const isDbReady = () => mongoose.connection.readyState === 1;
const memoryCarts = new Map();

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate('items.productId');
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
};

const formatCartItems = (cart) => {
  return cart.items
    .filter((item) => item.productId != null)
    .map((item) => {
      const isPopulated = item.productId && typeof item.productId === 'object' && item.productId.name;
      return {
        productId: isPopulated ? String(item.productId._id) : String(item.productId),
        size: item.size,
        quantity: item.quantity,
        name: isPopulated ? item.productId.name : item.name || '',
        price: isPopulated ? item.productId.price : item.price || 0,
        image: isPopulated ? item.productId.image : item.image || '',
      };
    });
};

// @desc    Get signed-in user cart
// @route   GET /api/cart
// @access  Private
const getCart = async (req, res) => {
  const userKey = String(req.user._id);
  if (isDbReady()) {
    try {
      const cart = await getOrCreateCart(req.user._id);
      return res.json({ items: formatCartItems(cart) });
    } catch (error) {
      console.warn('[DB Error during getCart, using memory cart]:', error.message);
    }
  }

  return res.json({ items: memoryCarts.get(userKey) || [] });
};

// @desc    Add item to cart or increment quantity (resolves price from server catalog)
// @route   POST /api/cart
// @access  Private
const addToCart = async (req, res) => {
  const { productId, size = 'M', quantity = 1 } = req.body || {};
  const cleanSize = typeof size === 'string' && size.trim() ? size.trim().slice(0, 24) : '';
  const qty = Number(quantity);

  if (!productId || !cleanSize || !Number.isInteger(qty) || qty < 1 || qty > 99) {
    return res.status(400).json({ message: 'Valid productId, size, and quantity (1-99) are required.' });
  }

  const catalogProduct = await findProductRecord(productId);
  if (!catalogProduct) {
    return res.status(404).json({ message: 'Product not found in catalog.' });
  }

  if (isDbReady()) {
    try {
      let cart = await Cart.findOne({ user: req.user._id });
      const resolvedProdId = String(catalogProduct._id || productId);

      if (!cart) {
        cart = await Cart.create({
          user: req.user._id,
          items: [{ productId: resolvedProdId, size: cleanSize, quantity: qty }],
        });
      } else {
        const existingItemIndex = cart.items.findIndex(
          (item) => item.productId.toString() === resolvedProdId && item.size === cleanSize
        );
        if (existingItemIndex >= 0) {
          cart.items[existingItemIndex].quantity = Math.min(99, cart.items[existingItemIndex].quantity + qty);
        } else {
          cart.items.push({ productId: resolvedProdId, size: cleanSize, quantity: qty });
        }
        await cart.save();
      }

      await cart.populate('items.productId');
      return res.json({ items: formatCartItems(cart) });
    } catch (error) {
      console.warn('[DB Error during addToCart, using memory cart]:', error.message);
    }
  }

  const userKey = String(req.user._id);
  const current = [...(memoryCarts.get(userKey) || [])];
  const canonicalId = String(catalogProduct.id || catalogProduct._id);
  const existingIdx = current.findIndex(
    (i) => (String(i.productId) === canonicalId || String(i.productId) === String(productId)) && i.size === cleanSize
  );

  if (existingIdx >= 0) {
    current[existingIdx] = {
      ...current[existingIdx],
      quantity: Math.min(99, Number(current[existingIdx].quantity) + qty),
    };
  } else {
    current.push({
      productId: catalogProduct.id || catalogProduct._id,
      name: catalogProduct.name,
      price: Number(catalogProduct.price),
      image: catalogProduct.image,
      size: cleanSize,
      quantity: qty,
      tryOnFit: Boolean(catalogProduct.vtoType),
    });
  }

  memoryCarts.set(userKey, current);
  return res.json({ items: current });
};

// @desc    Update cart item quantity
// @route   PUT /api/cart
// @access  Private
const updateCart = async (req, res) => {
  const { productId, size, quantity } = req.body || {};
  const cleanSize = typeof size === 'string' && size.trim() ? size.trim().slice(0, 24) : '';
  const qty = Number(quantity);

  if (!productId || !cleanSize || !Number.isInteger(qty) || qty < 0 || qty > 99) {
    return res.status(400).json({ message: 'Valid productId, size, and integer quantity (0-99) required.' });
  }

  if (isDbReady()) {
    try {
      const cart = await Cart.findOne({ user: req.user._id });
      if (!cart) return res.status(404).json({ message: 'Cart not found' });

      const existingItemIndex = cart.items.findIndex(
        (item) => item.productId.toString() === String(productId) && item.size === cleanSize
      );

      if (existingItemIndex < 0) {
        return res.status(404).json({ message: 'Item not found in cart' });
      }

      if (qty > 0) {
        cart.items[existingItemIndex].quantity = qty;
      } else {
        cart.items.splice(existingItemIndex, 1);
      }
      await cart.save();
      await cart.populate('items.productId');
      return res.json({ items: formatCartItems(cart) });
    } catch (error) {
      console.warn('[DB Error during updateCart, using memory cart]:', error.message);
    }
  }

  const userKey = String(req.user._id);
  const current = [...(memoryCarts.get(userKey) || [])];
  const idx = current.findIndex((i) => String(i.productId) === String(productId) && i.size === cleanSize);
  if (idx < 0) {
    return res.status(404).json({ message: 'Item not found in cart' });
  }

  if (qty > 0) {
    current[idx] = { ...current[idx], quantity: qty };
  } else {
    current.splice(idx, 1);
  }
  memoryCarts.set(userKey, current);
  return res.json({ items: current });
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/:productId/:size
// @access  Private
const removeFromCart = async (req, res) => {
  const { productId, size } = req.params;

  if (isDbReady()) {
    try {
      const cart = await Cart.findOne({ user: req.user._id });
      if (!cart) return res.status(404).json({ message: 'Cart not found' });

      cart.items = cart.items.filter(
        (item) => !(item.productId.toString() === String(productId) && item.size === size)
      );
      await cart.save();
      await cart.populate('items.productId');
      return res.json({ items: formatCartItems(cart) });
    } catch (error) {
      console.warn('[DB Error during removeFromCart, using memory cart]:', error.message);
    }
  }

  const userKey = String(req.user._id);
  const next = (memoryCarts.get(userKey) || []).filter(
    (i) => !(String(i.productId) === String(productId) && (size ? i.size === size : true))
  );
  memoryCarts.set(userKey, next);
  return res.json({ items: next });
};

// @desc    Clear entire cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = async (req, res) => {
  if (isDbReady()) {
    try {
      const cart = await Cart.findOne({ user: req.user._id });
      if (cart) {
        cart.items = [];
        await cart.save();
      }
      return res.json({ items: [] });
    } catch (error) {
      console.warn('[DB Error during clearCart, using memory cart]:', error.message);
    }
  }

  memoryCarts.set(String(req.user._id), []);
  return res.json({ items: [] });
};

module.exports = {
  getCart,
  addToCart,
  updateCart,
  removeFromCart,
  clearCart,
};
