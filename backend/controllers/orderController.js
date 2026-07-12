import orderModel from "../models/orderModel.js";
import productModel from "../models/productModel.js";
import { sendInvoiceEmail, sendTrackingUpdateEmail } from "../utils/mailer.js";

//Global variables
const currency = 'Rs'
const deliveryCharge = 10


// Placing orders using COD method
const placeOrder = async (req,res) => {

    try {
        const {userId,items,amount,address} = req.body;

        // Validate stock for all items
        for (const item of items) {
            const product = await productModel.findById(item._id)
            if (!product) {
                return res.json({ success: false, message: `Product not found: ${item._id}` })
            }
            const available = product.stock?.[item.size] ?? 0
            if (available < item.quantity) {
                return res.json({ success: false, message: `Insufficient stock for ${product.name} (${item.size}). Available: ${available}` })
            }
        }

        // Deduct stock for all items
        for (const item of items) {
            await productModel.findByIdAndUpdate(item._id, {
                $inc: { [`stock.${item.size}`]: -item.quantity }
            })
        }

        const orderData = {
            userId,
            items,
            address,
            amount,
            paymentMethod:"COD",
            payment:false,
            date: Date.now()
        }

        const newOrder = new orderModel(orderData)
        await newOrder.save()

        await sendInvoiceEmail(orderData, newOrder._id)

        res.json ({success:true,message:"Order Placed"})

    } catch (error) {
        console.log(error)
        res.json ({success:false,message:"error.message"})
    }
}


// Placing orders using Stripe method
// const placeOrderStripe = async (req,res) => {

// }


// // Placing orders using Razorpay method
// const placeOrderRazorpay = async (req,res) => {

// }


// All orders data for Admin panel
const allOrders = async (req,res) => {
    
    try {
        
        const orders = await orderModel.find({})
        res.json({success:true,orders})
        
    } catch (error) {
        
         console.log(error)
        res.json ({success:false,message:"error.message"})
        
    }

}


// User order data for Frontend
const userOrders = async (req,res) => {
    try {
        const { userId } = req.body
        const orders = await orderModel.find({ userId })
        res.json({success:true, orders})
    } catch (error) {
        console.log(error)
        res.json ({success:false,message:"error.message"})
    }
}

// update order status from admin panel
const updateStatus = async (req,res) => {

    try {

        const {orderId, status} = req.body

        const order = await orderModel.findByIdAndUpdate(orderId, {status}, { new: true })
        if (order) {
            await sendTrackingUpdateEmail(order, orderId, status)
        }
        res.json({success:true, message:'Status Update'})
        
    } catch (error) {
        console.log(error)
        res.json({success:false,massage:error.massage})
    }

}

export{placeOrder,allOrders,userOrders,updateStatus}



