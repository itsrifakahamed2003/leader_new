import React from 'react'
import { assets } from '../assets/assets'

const Footer = () => {
  return (
    <div>
      <div className='flex flex-row justify-between items-start gap-14 my-10 mt-40 text-left'>

        <div>
            
           <img src={assets.logo2} className='mb-5 w-32' alt="" /> 
            
            <p className='text-sm text-gray-600'>
                 We are committed to delivering stylish and affordable products that meet everyday needs. With a passion for quality and customer happiness, our platform continues to grow and serve people better every day.
            </p>

        </div>

        <div>
            <p className='text-xl font-medium mb-5'>COMPANY</p>
            <ul className='text-sm text-gray-600'>
                <li>Home</li>
                <li>About us</li>
                <li>Delivery</li>
                <li>Privacy policy</li>
            </ul>
        </div>

        <div>
            <p className='text-xl font-medium mb-5'>GET IN TOUCH</p>
            <ul className='text-sm text-gray-600'>
                <li>+94 75 042 4584</li>
                <li>contact@leader.com</li>
                
            </ul>
            
        </div>
      </div>
      <div>
        <hr/>
        <p className='py-5 text-sm text-center'>Copyright 2024@leader.com - All rights reserved.</p>
      </div>
    </div>
  )
}

export default Footer
