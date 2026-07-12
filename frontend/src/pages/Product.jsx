import React, { useContext, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom';
import { ShopContext } from '../context/ShopContext';
import { assets } from '../assets/assets';
import RelatedProducts from '../components/RelatedProducts';
import axios from 'axios';
import { toast } from 'react-toastify';

const Product = () => {

  const { productId } = useParams();
  const { products, currency, addToCart, token, backendUrl } = useContext(ShopContext);
  const [productsData, setProductsData] = useState(null);
  const [image, setImage] = useState('');
  const [size, setSize] = useState('');
  const [hoverRating, setHoverRating] = useState(0);

  // calculate average rating dynamically
  let averageRating = 0;
  let reviewCount = 0;
  if (productsData?.ratings && productsData.ratings.length > 0) {
    reviewCount = productsData.ratings.length;
    const sum = productsData.ratings.reduce((acc, curr) => acc + curr.rating, 0);
    averageRating = sum / reviewCount;
  } else {
    // fallback if no ratings yet
    averageRating = productsData?.rating || 4;
    reviewCount = productsData?.reviews || 122;
  }

  const submitRating = async (rating) => {
    if (!token) {
      toast.error("Please login to rate this product");
      return;
    }
    try {
      const response = await axios.post(backendUrl + '/api/product/rate', { productId, rating }, { headers: { token } });
      if (response.data.success) {
        toast.success("Rating submitted!");
        setProductsData(response.data.product); // update local state instantly
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.message);
    }
  }

  const fetchProductData = () => {

    const product = products.find((item) => item._id === productId);

    if (product) {
      setProductsData(product);
      setImage(product.image[0]);
    }
  }

  useEffect(() => {
    fetchProductData();
  }, [productId, products]);

  return productsData ? (
    <div className='border-t-2 pt-10 transition-opacity ease-in duration-500 opacity-100'>

      <div className='flex gap-12 sm:gap-12 flex-col sm:flex-row'>

        {/* Product Images */}
        <div className='flex-1 flex flex-col-reverse gap-3 sm:flex-row'>

          <div className='flex sm:flex-col overflow-x-auto sm:overflow-y-scroll justify-between sm:justify-normal sm:w-[18.7%] w-full'>

            {productsData.image?.map((item, index) => (
              <img
                onClick={() => setImage(item)}
                src={item}
                key={index}
                className='w-[24%] sm:w-full sm:mb-3 flex-shrink-0 cursor-pointer'
                alt=""
              />
            ))}

          </div>

          <div className='w-full sm:w-[80%]'>
            <img className='w-full h-auto' src={image} alt="" />
          </div>

        </div>

        {/* Product Info */}
        <div className='flex-1'>

          <h1 className='font-medium text-2xl mt-2'>
            {productsData.name}
          </h1>

          <div className='flex items-center gap-1 mt-2'>
            {[...Array(5)].map((_, index) => (
              <img 
                key={index}
                onClick={() => submitRating(index + 1)}
                onMouseEnter={() => setHoverRating(index + 1)}
                onMouseLeave={() => setHoverRating(0)}
                src={(hoverRating || Math.floor(averageRating)) > index ? assets.star_icon : assets.star_dull_icon} 
                alt="" 
                className="w-3.5 cursor-pointer transition-transform hover:scale-110" 
              />
            ))}
            <p className='pl-2'>({reviewCount})</p>
          </div>

          <p className='mt-5 text-3xl font-medium'>
            {currency}{productsData.price}
          </p>

          <p className='mt-5 text-gray-500 md:w-4/5'>
            {productsData.description}
          </p>

          <div className='flex flex-col gap-4 my-8'>

            <p>Select Size</p>

            <div className='flex gap-2'>

              {productsData.sizes?.map((item, index) => {
                const sizeStock = productsData.stock?.[item] ?? 0;
                return (
                  <button
                    key={index}
                    onClick={() => setSize(item)}
                    className={`border py-2 px-4 relative ${item === size ? 'border-orange-500' : ''} ${sizeStock === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                    disabled={sizeStock === 0}
                    title={sizeStock === 0 ? 'Out of Stock' : `${sizeStock} in stock`}
                  >
                    {item}
                    {sizeStock === 0 && <span className='absolute -top-1 -right-1 bg-red-500 text-white text-[9px] px-1 rounded'>✕</span>}
                  </button>
                );
              })}

            </div>

            {size && (
              <p className={`text-sm font-medium ${
                (productsData.stock?.[size] ?? 0) === 0
                  ? 'text-red-500'
                  : (productsData.stock?.[size] ?? 0) <= 5
                  ? 'text-orange-500'
                  : 'text-green-600'
              }`}>
                {(productsData.stock?.[size] ?? 0) === 0
                  ? 'Out of Stock'
                  : (productsData.stock?.[size] ?? 0) <= 5
                  ? `Only ${productsData.stock[size]} left!`
                  : 'In Stock'}
              </p>
            )}

          </div>

          <button
            onClick={() => addToCart(productsData._id, size)}
            disabled={size ? (productsData.stock?.[size] ?? 0) === 0 : false}
            className={`px-8 py-3 text-sm ${size && (productsData.stock?.[size] ?? 0) === 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-black active:bg-gray-700'} text-white`}
          >
            {size && (productsData.stock?.[size] ?? 0) === 0 ? 'OUT OF STOCK' : 'ADD TO CART'}
          </button>

        </div>

      </div>

      {/* Description */}
      <div className='mt-20'>

        <div className='flex'>
          <b className='border px-5 py-3 text-sm'>Description</b>
          <p className='border px-5 py-3 text-sm'>Reviews ({reviewCount})</p>
        </div>

        <div className='flex flex-col gap-4 border px-6 py-6 text-sm text-gray-500'>
          <p>An e-commerce platform for buying and selling products online.</p>
          <p>E-commerce website typical features include product listings, shopping cart functionality, and secure checkout processes.</p>
        </div>

      </div>

      {/* Related Products */}
      <RelatedProducts
        category={productsData.category}
        subCategory={productsData.subCategory}
      />

    </div>

  ) : (
    <div>Loading...</div>
  )
}

export default Product