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


exports.verifyPayment = async (req, res)=>{
    try {
        const {reference} = req.query

        const response = await axios.get(`https://api.korapay.com/merchant/api/v1/charges/${reference}`, {
            headers: {
                Authorization: `Bearer ${process.env.KORA_SECRET}`
            }
        })

        // THIS CONSOLE.LOG IS NEEDED TO DO INORDER TO KNOW HOW YOUE DOCUMENTATION IS COMING INCASE YOU ARENT WORKING WITH KORA GATEWAY
        console.log(response.data.data)

        if(response.data?.data?.status == "success" && response.data?.status == true ){
            const payment = await paymentModel.findOne({reference})
            const product = await productModel.findOne(payment.productId)

            if(payment.status === "completed"){
                return res.status(200).json({
                    message: `Payment already completed`
                })
            }

            payment.status = 'Completed'

            // product.stock -= payment.quantity

            product.stock = product.stock - payment.quantity

            await product.save();
            await payment.save()

            return res.status(200).json({
                message: `Payment verified successfully`,
                data: payment
            })

        }

        
    } catch (error) {
           res.status(500).json({
            message: error.message
        })
    }
}



exports.getAllPaymentHistory = async ()=>{
    try {
        const paymentHistory = await paymentModel.find()
    } catch (error) {
          res.status(500).json({
            message: error.message
        })
    }
}

exports.paymentWebook = async (req, res)=>{
    try {
        const {event, data}= req.body

        const payment = await paymentModel.findOne({reference: data.reference})
        const product = await productModel(payment.productId)

        if(event == "charges.success" && payment.status !== 'completed'){

            payment.status = 'completed'
            product.stock = product.stock - payment.quantity

            await payment.save();
            await product.save()


            return res.status(200)

        }




        
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}