import { v2 as cloudinary } from "cloudinary"
import ProductModel from "../models/productModel.js"
import productModel from "../models/productModel.js"


const addProduct = async (req, res) => {
    try {

        const { name, description, price, category, subCategory, sizes, bestSeller, stock } = req.body

        const image1 = req.files?.image1?.[0]
        const image2 = req.files?.image2?.[0]
        const image3 = req.files?.image3?.[0]
        const image4 = req.files?.image4?.[0]

        const images = [image1, image2, image3, image4].filter((item) => item !== undefined)

        let imagesUrl = await Promise.all(
            images.map(async (item) => {
                
                let result = await cloudinary.uploader.upload(item.path);
                return result.secure_url
            })
        )

        const productData = {
            name,
            description,
            price: Number(price),
            category,
            subCategory,
            sizes: JSON.parse(sizes),
            bestSeller: bestSeller === "true" ? true : false,
            image: imagesUrl,
            stock: stock ? JSON.parse(stock) : {},
            date: Date.now()
        }

        console.log(productData);

        const product = new ProductModel(productData);
        await product.save()

        res.json({ success: true, message: "Product added successfully" })


    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

//function for list product
const listProduct = async (req,res) => {

    try {

        const products = await productModel.find({});
        res.json({success:true,products})
        
    } catch (error) {

        console.log(error)
        res.json({ success: false, message: error.message })

        
    }
    
}

//function for remove product
const removeProduct = async (req,res) => {

    try {

        await productModel.findByIdAndDelete(req.body.id)
        res.json({success:true,message:"Product Removed"}) 
        
    } catch (error) {

        console.log(error)
        res.json({ success: false, message: error.message })
        
    }
    
}

//function for single product info
const singleProduct = async (req,res) => {

    try{

        const {productId} = req.body
        const product = await productModel.findById(productId)
        res.json({success:true,product})

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}
// function for rating a product
const rateProduct = async (req, res) => {
    try {
        const { productId, rating, userId } = req.body;
        
        const product = await productModel.findById(productId);
        if (!product) {
            return res.json({ success: false, message: "Product not found" });
        }
        
        // Find if user already rated this product
        const existingRatingIndex = product.ratings.findIndex(r => r.userId === userId);
        
        if (existingRatingIndex >= 0) {
            // Update existing rating
            product.ratings[existingRatingIndex].rating = Number(rating);
        } else {
            // Add new rating
            product.ratings.push({ userId, rating: Number(rating) });
        }
        
        // Mongoose needs to know the array was modified since we might be mutating an object inside it
        product.markModified('ratings');
        await product.save();
        
        res.json({ success: true, message: "Rating submitted successfully", product });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

const updateStock = async (req, res) => {
    try {
        const { productId, stock } = req.body
        const product = await productModel.findById(productId)
        if (!product) {
            return res.json({ success: false, message: "Product not found" })
        }
        product.stock = stock
        product.markModified('stock')
        await product.save()
        res.json({ success: true, message: "Stock updated successfully" })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

export {listProduct,addProduct,removeProduct,singleProduct,rateProduct,updateStock}