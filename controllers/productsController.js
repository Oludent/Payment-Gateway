const productModel = require('../models/products')


exports.createProduct = async (req, res) =>{
    try {
        const {name, price, description, stock} = req.body;
        const product = new productModel({
            name, 
            price, 
            description, 
            stock
        })

        await product.save()

        res.status(201).json({
            message: `Product created successfully`,
            data: product
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}



exports.getAllProducts = async (req, res) =>{
    try {
        const products = await productModel.find()
        res.status(200).json({
            message: `All Products found and the total is: ${products.length}`,
            data: products
        })
    } catch (error) {
         res.status(500).json({
            message: error.message
        })
    }
}




exports.getProductById = async (req, res)=>{
    try {
        const {id} = req.params
        const product = await productModel.findById(id)
        if(!product){
            return res.status(404).json({
                message: `Product not found`
            })
        }
        
        res.status(200).json({
            message: `Product found successfully`,
            data: product
        })
        
    } catch (error) {
         res.status(500).json({
            message: error.message
        })
    }
}