const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    orderId: { type: String, unique: true, required: true },
    userId: { type: String, required: true },
    userName: { type: String, required: true },
    items: [{
        productId: String,
        productName: String,
        price: Number,
        quantity: Number,
        total: Number
    }],
    totalAmount: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    finalAmount: { type: Number, required: true },
    shippingCost: { type: Number, default: 0 },
    status: { type: String, enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'], default: 'pending' },
    shippingMethod: { type: String, default: 'standard' },
    paymentMethod: { type: String, default: 'COD' },
    deliveryAddress: String,
    notes: String,
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', orderSchema);