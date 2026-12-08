const Stripe = require('stripe');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const { findProductRecord } = require('./productController');

const isDbReady = () => mongoose.connection.readyState === 1;
const ALLOWED_ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

function getStripeClient() {
  const key = process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY.trim();
  if (!key) return null;
  return new Stripe(key);
}

const memoryOrders = [];

async function buildAuthoritativeOrderItems(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > 50) {
    return { error: 'Order must contain 1 to 50 valid items.' };
  }

  const verifiedItems = [];
  let subtotal = 0;

  for (const item of rawItems) {
    const productId = item?.productId || item?.id || item?._id;
    const qty = Number(item?.quantity);
    const size = typeof item?.size === 'string' && item.size.trim() ? item.size.trim().slice(0, 24) : 'M';

    if (!productId || !Number.isInteger(qty) || qty < 1 || qty > 99) {
      return { error: 'Invalid product item or quantity in order payload.' };
    }

    const catalogProduct = await findProductRecord(productId);
    if (!catalogProduct) {
      return { error: `Ordered item (${productId}) no longer exists in catalog.` };
    }

    const unitPrice = Number(catalogProduct.price);
    subtotal += unitPrice * qty;
    verifiedItems.push({
      productId: String(catalogProduct._id || catalogProduct.id),
      name: catalogProduct.name,
      price: unitPrice,
      quantity: qty,
      size,
      image: catalogProduct.image,
    });
  }

  const shippingFee = subtotal > 120 || subtotal === 0 ? 0 : 15;
  const totalPrice = Number((subtotal + shippingFee).toFixed(2));
  return { verifiedItems, subtotal, shippingFee, totalPrice };
}

function validateShippingDetails(shippingDetails) {
  if (!shippingDetails || typeof shippingDetails !== 'object') {
    return null;
  }
  const { fullName, address, city, postalCode, country, state, phoneNumber } = shippingDetails;
  if (
    typeof fullName !== 'string' ||
    typeof address !== 'string' ||
    typeof city !== 'string' ||
    typeof postalCode !== 'string' ||
    typeof country !== 'string' ||
    !fullName.trim() ||
    !address.trim() ||
    !city.trim() ||
    !postalCode.trim() ||
    !country.trim()
  ) {
    return null;
  }
  return {
    fullName: fullName.trim().slice(0, 120),
    address: address.trim().slice(0, 200),
    city: city.trim().slice(0, 80),
    state: typeof state === 'string' ? state.trim().slice(0, 80) : '',
    postalCode: postalCode.trim().slice(0, 24),
    country: country.trim().slice(0, 80),
    phoneNumber: typeof phoneNumber === 'string' ? phoneNumber.trim().slice(0, 32) : '',
  };
}

// @desc    Create a Stripe PaymentIntent + pending order (Card & UPI)
// @route   POST /api/orders/create-payment-intent
// @access  Private
const createPaymentIntent = async (req, res) => {
  const stripe = getStripeClient();
  if (!stripe) {
    return res.status(503).json({
      message: 'Online card payments are not configured yet. Please select Cash on Delivery.',
    });
  }

  const { items, shippingDetails, paymentMethod } = req.body || {};
  const cleanShipping = validateShippingDetails(shippingDetails);
  if (!cleanShipping) {
    return res.status(400).json({ message: 'Valid shipping details are required.' });
  }

  const pricing = await buildAuthoritativeOrderItems(items);
  if (pricing.error) {
    return res.status(400).json({ message: pricing.error });
  }

  const isUpi = paymentMethod === 'UPI / Digital Wallet';
  const amount = Math.round(pricing.totalPrice * 100);
  const currency = 'inr';

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency,
      payment_method_types: isUpi ? ['upi'] : ['card'],
      metadata: { userId: String(req.user._id) },
    });

    const order = new Order({
      user: req.user._id,
      items: pricing.verifiedItems,
      shippingDetails: cleanShipping,
      totalPrice: pricing.totalPrice,
      paymentMethod,
      paymentIntentId: paymentIntent.id,
      paymentStatus: isUpi ? 'pending_upi' : 'unpaid',
      status: 'Pending',
    });

    const savedOrder = await order.save();
    return res.json({
      clientSecret: paymentIntent.client_secret,
      orderId: savedOrder._id,
    });
  } catch (error) {
    console.error('[Stripe] createPaymentIntent error:', error.message);
    return res.status(500).json({ message: 'Failed to initiate payment.' });
  }
};

// @desc    Create new order (Cash on Delivery)
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
  const { items, shippingDetails, paymentMethod } = req.body || {};
  const cleanShipping = validateShippingDetails(shippingDetails);

  if (!cleanShipping) {
    return res.status(400).json({ message: 'Valid shipping details are required.' });
  }

  const pricing = await buildAuthoritativeOrderItems(items);
  if (pricing.error) {
    return res.status(400).json({ message: pricing.error });
  }

  if (isDbReady()) {
    try {
      const order = new Order({
        user: req.user._id,
        items: pricing.verifiedItems,
        shippingDetails: cleanShipping,
        totalPrice: pricing.totalPrice,
        paymentMethod: paymentMethod === 'Cash on Delivery' ? 'Cash on Delivery' : 'Cash on Delivery',
        paymentStatus: 'unpaid',
        status: 'Pending',
      });

      const createdOrder = await order.save();
      const cart = await Cart.findOne({ user: req.user._id });
      if (cart) {
        cart.items = [];
        await cart.save();
      }

      return res.status(201).json(createdOrder);
    } catch (error) {
      console.warn('[DB Error during createOrder, using memory store]:', error.message);
    }
  }

  const newOrder = {
    _id: `LX-${Math.floor(10000 + Math.random() * 90000)}`,
    user: { _id: String(req.user._id), name: req.user.name, email: req.user.email },
    items: pricing.verifiedItems,
    shippingDetails: cleanShipping,
    totalPrice: pricing.totalPrice,
    paymentMethod: 'Cash on Delivery',
    status: 'Processing',
    createdAt: new Date().toISOString(),
  };
  memoryOrders.unshift(newOrder);
  return res.status(201).json(newOrder);
};

// @desc    Get strictly the signed-in user's own orders
// @route   GET /api/orders/myorders
// @access  Private
const getUserOrders = async (req, res) => {
  if (isDbReady()) {
    try {
      const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
      await Order.populate(orders, { path: 'items.productId', select: 'name image price' });
      const sanitized = orders.map((order) => ({
        ...order.toObject(),
        items: order.items.filter((item) => item.productId != null),
      }));
      return res.json(sanitized);
    } catch (error) {
      console.warn('[DB Error during getUserOrders, using memory store]:', error.message);
    }
  }

  const userOrders = memoryOrders.filter(
    (o) => String(o.user?._id || o.user) === String(req.user._id)
  );
  return res.json(userOrders);
};

// @desc    Get all orders (Admin only)
// @route   GET /api/orders
// @access  Private/Admin
const getAllOrders = async (_req, res) => {
  if (isDbReady()) {
    try {
      const orders = await Order.find({})
        .populate('user', 'name email')
        .populate('items.productId', 'name image price')
        .sort({ createdAt: -1 });
      return res.json(orders);
    } catch (error) {
      console.warn('[DB Error during getAllOrders, using memory store]:', error.message);
    }
  }

  return res.json(memoryOrders);
};

// @desc    Update order status (Admin only)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res) => {
  const { status } = req.body || {};
  const targetId = String(req.params.id);

  if (typeof status !== 'string' || !ALLOWED_ORDER_STATUSES.includes(status)) {
    return res.status(400).json({ message: 'Invalid order status value.' });
  }

  if (isDbReady()) {
    try {
      const order = await Order.findById(targetId);
      if (order) {
        order.status = status;
        const updatedOrder = await order.save();
        return res.json(updatedOrder);
      }
    } catch (error) {
      console.warn('[DB Error during updateOrderStatus]:', error.message);
    }
  }

  const order = memoryOrders.find((o) => String(o._id) === targetId || String(o.id) === targetId);
  if (!order) {
    return res.status(404).json({ message: 'Order not found.' });
  }
  order.status = status;
  return res.json(order);
};

module.exports = {
  createOrder,
  createPaymentIntent,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
};
