const router = require('express').Router()

const {createProduct, getAllProducts, getProductById}= require('../controllers/productsController')

router.post('/create-product', createProduct);

router.get('/get-all', getAllProducts);

router.get('/get-one', getProductById);




module.exports = router
