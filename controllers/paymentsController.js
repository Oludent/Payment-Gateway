const paymentModel = require('../models/payments')
const productModel = require('../models/products')
const axios = require('axios')
const otpGenerator = require('otp-generator')


exports.initializePayment = async (req, res)=>{
    try {
        const {productId} = req.params
        const {name, email, quantity} = req.body
        const ref = otpGenerator.generate(8, {specialChars: false, upperCaseAlphabets: false})

        const reference = `TCA_8-${ref}`;

        const product = await productModel.findById(productId)

        if(!product){
            return res.status(400).json({
                message: `Product does not exists`
            })
        }

        if(quantity > product.stock) {
            return res.status(404).json({
                message: `Insufficient stock`
            })
        }

        const paymentData = {
            customer: {
                name,
                email
            },
            currency: 'NGN',
            reference,
            amount: product.price * quantity
        }

        const response = await axios.post('https://api.korapay.com/merchant/api/v1/charges/initialize', paymentData, {
            headers: {
                Authorization: `Bearer ${process.env.KORA_SECRET}`
            }
        })

        const payment = new paymentModel({
            productId,
            reference: response.data.data.reference,
            amount: paymentData.amount,
            email,
            customerName: name,
            quantity
        })
        await payment.save()

        res.status(201).json({
            message: `Payment Initialized`,
            data: {
                reference: response.data.data.reference,
                checkout_url: response.data.data.checkout_url
            }
        })

        
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }

}
