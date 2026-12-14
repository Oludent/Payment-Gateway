const mongoose = require('mongoose')

const paymentSchema = new mongoose.Schema({
    amount: {
        type: Number,
        required: true
    },
    productId: {
        type: mongoose.SchemaTypes.ObjectId,
        ref: 'Produts',
        required: true
    },
    status: {
        type: String,
        enum: ['Pending', 'Completed', 'Failed'],
        default: 'Pending'
    },
    quantity: {
        type: Number,
        required: true
    },
    reference: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    customerName: {
        type: String,
        required: true
    }
}, {
    timestamps: true
})


const paymentModel = mongoose.model('Payments', paymentSchema)


module.exports = paymentModel

