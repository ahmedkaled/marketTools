const express = require('express');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');
const User = require('../models/User');
const Coupon = require('../models/Coupon');
const router = express.Router();

// ===== PRODUCTS =====
// Get unique categories
router.get('/categories', async (req, res) => {
    try {
        console.log('📌 GET /api/categories called');
        const categories = await Product.distinct('category');
        console.log('📌 Categories found:', categories);
        res.json(categories);
    } catch (err) {
        console.error('❌ Error in categories:', err);
        res.status(500).json({ message: err.message });
    }
});

// Get all products
router.get('/products', async (req, res) => {
    try {
        const products = await Product.find();
        res.json(products);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get single product with reviews
router.get('/products/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        const reviews = await Review.find({ productId: req.params.id, approved: true });
        res.json({ product, reviews });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Add product
router.post('/products', async (req, res) => {
    try {
        const newProduct = new Product(req.body);
        const savedProduct = await newProduct.save();
        res.status(201).json(savedProduct);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Update product
router.put('/products/:id', async (req, res) => {
    try {
        const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { returnDocument: 'after' });
        res.json(updated);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Delete product
router.delete('/products/:id', async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id);
        res.json({ message: "تم حذف المنتج" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// ===== ORDERS =====
// Create order
router.post('/orders', async (req, res) => {
    try {
        const orderId = 'ORD-' + Date.now();
        const newOrder = new Order({ ...req.body, orderId });
        const savedOrder = await newOrder.save();
        res.status(201).json(savedOrder);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Get user orders
router.get('/orders/user/:userId', async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.params.userId });
        // معالجة البيانات للتأكد من وجود جميع الحقول المطلوبة
        const processedOrders = orders.map(order => {
            const items = order.items.map(item => {
                const productName = (item.productName && item.productName.trim()) ? item.productName : 
                                    (item.name && item.name.trim()) ? item.name : 'منتج';
                return {
                    productId: item.productId || item.id || '',
                    productName: productName,
                    price: item.price || 0,
                    quantity: item.quantity || 1,
                    total: item.total || (item.price || 0) * (item.quantity || 1)
                };
            });
            return { ...order.toObject(), items };
        });
        res.json(processedOrders);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get all orders (admin)
router.get('/orders', async (req, res) => {
    try {
        const orders = await Order.find();
        // معالجة البيانات للتأكد من وجود جميع الحقول المطلوبة
        const processedOrders = orders.map(order => {
            const items = order.items.map(item => {
                const productName = (item.productName && item.productName.trim()) ? item.productName : 
                                    (item.name && item.name.trim()) ? item.name : 'منتج';
                return {
                    productId: item.productId || item.id || '',
                    productName: productName,
                    price: item.price || 0,
                    quantity: item.quantity || 1,
                    total: item.total || (item.price || 0) * (item.quantity || 1)
                };
            });
            return { ...order.toObject(), items };
        });
        res.json(processedOrders);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update order status (admin)
router.put('/orders/:id/status', async (req, res) => {
    try {
        const updated = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status, updatedAt: Date.now() }, { returnDocument: 'after' });
        res.json(updated);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// ===== REVIEWS =====
// Add review
router.post('/reviews', async (req, res) => {
    try {
        const newReview = new Review(req.body);
        const savedReview = await newReview.save();
        
        // Update product rating
        const reviews = await Review.find({ productId: req.body.productId, approved: true });
        const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
        await Product.findByIdAndUpdate(req.body.productId, { rating: avgRating, reviewCount: reviews.length });
        
        res.status(201).json(savedReview);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Get product reviews
router.get('/reviews/:productId', async (req, res) => {
    try {
        const reviews = await Review.find({ productId: req.params.productId, approved: true });
        res.json(reviews);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get pending reviews (admin)
router.get('/reviews-pending', async (req, res) => {
    try {
        const reviews = await Review.find({ approved: false });
        res.json(reviews);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Approve review (admin)
router.put('/reviews/:id/approve', async (req, res) => {
    try {
        const updated = await Review.findByIdAndUpdate(req.params.id, { approved: true }, { returnDocument: 'after' });
        res.json(updated);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// ===== COUPONS =====
// Create coupon (admin)
router.post('/coupons', async (req, res) => {
    try {
        const newCoupon = new Coupon(req.body);
        const saved = await newCoupon.save();
        res.status(201).json(saved);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Validate coupon
router.post('/coupons/validate', async (req, res) => {
    try {
        const coupon = await Coupon.findOne({ code: req.body.code.toUpperCase(), active: true });
        if (!coupon) return res.status(404).json({ message: 'كوبون غير صحيح' });
        if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) return res.status(400).json({ message: 'انتهت استخدامات الكوبون' });
        if (coupon.expiryDate && coupon.expiryDate < new Date()) return res.status(400).json({ message: 'انتهت صلاحية الكوبون' });
        if (req.body.amount < coupon.minAmount) return res.status(400).json({ message: `الحد الأدنى ${coupon.minAmount} ج.م` });
        
        let discount = coupon.discountType === 'percentage' ? (req.body.amount * coupon.discountValue) / 100 : coupon.discountValue;
        if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
        
        res.json({ valid: true, discount, coupon });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get all coupons (admin)
router.get('/coupons', async (req, res) => {
    try {
        const coupons = await Coupon.find();
        res.json(coupons);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// ===== USERS =====
// Create/Register user
router.post('/users', async (req, res) => {
    try {
        const newUser = new User(req.body);
        const saved = await newUser.save();
        res.status(201).json(saved);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Get user
router.get('/users/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update user
router.put('/users/:id', async (req, res) => {
    try {
        const updated = await User.findByIdAndUpdate(req.params.id, req.body, { returnDocument: 'after' });
        res.json(updated);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;