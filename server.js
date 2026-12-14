require('dotenv').config()

const express = require('express');
require('./config/database')


const PORT = process.env.PORT || 3000;
const app = express();

const paymentRouter = require('./routes/paymentRouter')
const productRouter = require('./routes/productRouter')

app.use(express.json())
app.use(paymentRouter);
app.use(productRouter)


app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});