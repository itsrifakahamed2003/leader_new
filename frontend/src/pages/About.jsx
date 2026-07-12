import React from 'react'
import Title from '../components/Title'
import { assets } from '../assets/assets'
import NewsletterBox from '../components/NewsletterBox'

const About = () => {
  return (
    <div>
      <div className='text-2xl text-center pt-8 border-t'>
        <Title text1={'ABOUT'} text2={'US'} />
      </div>

      <div className='my-10 flex flex-col md:flex-row gap-16'>
        <img className='w-full md:max-w-[450px]' src={assets.about_img} alt="" />
        <div className='flex flex-col justify-center gap-6 md:w-2/4 text-gray-600'>
          <p>Leader was created with a passion for fashion and a vision to redefine the online shopping experience. Our journey began with a simple goal: to provide customers with a trusted platform where they can explore stylish, high-quality clothing and accessories from the comfort of their homes. We believe that fashion is more than just clothing — it is a way to express confidence, personality, and individuality.</p>
          <p>Since our beginning, Leader has been committed to offering a wide collection of trendy and comfortable products that suit every style and occasion. From casual wear to modern fashion essentials, we carefully select our collections to ensure quality, affordability, and customer satisfaction. Our team works continuously to bring the latest trends while maintaining a seamless and enjoyable shopping experience for every customer.</p>
          <b className='text-gray-800'>Our Mission</b>
          <p>Our mission at Leader is to empower customers with confidence, style, and convenience through a reliable online shopping platform. We are dedicated to delivering excellent service, quality products, and a smooth shopping journey from browsing to delivery and beyond.</p>
        </div>
      </div>

      <div className='text-xl py-4'>
        <Title text1={'WHY'} text2={'CHOOSE US'} />
      </div>

      <div className='flex flex-col md:flex-row text-sm mb-20'>
        <div className='border px-10 md:px-16 py-8 sm:py-20 flex flex-col gap-5'>
          <b>Quality Assurance:</b>
          <p className='text-gray-600'>At Leader, we carefully select every clothing item to ensure high quality, comfort, and modern style standards for our customers.</p>
        </div>
        <div className='border px-10 md:px-16 py-8 sm:py-20 flex flex-col gap-5'>
          <b>Convenience:</b>
          <p className='text-gray-600'>Our user-friendly shopping system allows customers to browse, select, and purchase products quickly and conveniently from anywhere.</p>
        </div>
        <div className='border px-10 md:px-16 py-8 sm:py-20 flex flex-col gap-5'>
          <b>Exceptional Customer Service:</b>
          <p className='text-gray-600'>Our dedicated support team is always ready to assist customers and provide a smooth, satisfying shopping experience at every step.</p>
        </div>
      </div>

      <NewsletterBox />


    </div>
  )
}

export default About
