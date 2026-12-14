const router = require('express').Router()

const {initializePayment}= require('../controllers/paymentsController')

router.post('/pay/:productId', initializePayment)




module.exports = router
