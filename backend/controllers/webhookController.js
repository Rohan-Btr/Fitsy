const Stripe = require('stripe');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const User = require('../models/User');
const { sendOrderConfirmationEmail } = require('../utils/sendEmail');

function getStripeClient() {
  const key = process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY.trim();
  if (!key) return null;
  return new Stripe(key);
}

/**
 * Stripe webhook handler.
 * IMPORTANT: This route requires the raw request body (not parsed JSON).
 *
 * @route POST /api/webhook/stripe
 */
const handleStripeWebhook = async (req, res) => {
  const stripe = getStripeClient();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET && process.env.STRIPE_WEBHOOK_SECRET.trim();

  if (!stripe || !webhookSecret) {
    return res.status(503).json({ message: 'Stripe webhook is not configured.' });
  }

  const sig = req.headers['stripe-signature'];
  if (!sig) {
    return res.status(400).json({ message: 'Missing stripe-signature header.' });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    console.error('[Webhook] Signature verification failed:', err.message);
    return res.status(400).json({ message: `Webhook Error: ${err.message}` });
  }

  const paymentIntent = event.data.object;

  if (event.type === 'payment_intent.succeeded') {
    try {
      const order = await Order.findOne({ paymentIntentId: paymentIntent.id });
      if (!order) {
        return res.json({ received: true });
      }

      order.paymentStatus = 'paid';
      order.status = 'Processing';
      order.paidAt = new Date();
      await order.save();

      const cart = await Cart.findOne({ user: order.user });
      if (cart) {
        cart.items = [];
        await cart.save();
      }

      await order.populate('items.productId', 'name image price');
      const user = await User.findById(order.user).select('name email');
      if (user?.email) {
        sendOrderConfirmationEmail({ to: user.email, order, userName: user.name });
      }
    } catch (err) {
      console.error('[Webhook] Error processing succeeded event:', err.message);
    }
  }

  if (event.type === 'payment_intent.payment_failed') {
    try {
      const order = await Order.findOne({ paymentIntentId: paymentIntent.id });
      if (order) {
        order.paymentStatus = 'failed';
        order.status = 'Failed';
        await order.save();
      }
    } catch (err) {
      console.error('[Webhook] Error processing failed event:', err.message);
    }
  }

  return res.json({ received: true });
};

module.exports = { handleStripeWebhook };
