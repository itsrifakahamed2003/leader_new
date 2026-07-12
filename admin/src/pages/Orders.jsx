import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { backendUrl, currency } from '../App'
import { toast } from 'react-toastify'
import { assets } from '../assets/assets'

const Orders = ({ token }) => {

  const [orders, setOrders] = useState([])

  const fetchAllorders = async () => {

    if (!token) {
      return null
    }

    try {

      const response = await axios.post(
        backendUrl + '/api/order/list',
        {},
        { headers: { token } }
      )

      if (response.data.success) {
        setOrders(response.data.orders)
      } else {
        toast.error(response.data.message)
      }

    } catch (error) {
      toast.error(error.message)
    }
  }

  const statusHandler= async (event, orderId) => {
try {
  const response = await axios.post (backendUrl+'/api/order/status' , {orderId, status:event.target.value}, {headers:{token}})

  if (response.data.success){

    await fetchAllorders()

  }
  } catch (error) {

    console.log(error)
    toast.error(response.data.message)

  }
  }

  useEffect(() => {
    fetchAllorders()
  }, [token])

  return (
    <div>
      <h3 className='text-lg font-semibold mb-4'>Order Page</h3>

      <div>
        {orders.map((order, index) => (

          <div
            key={index}
            className='grid grid-cols-1 sm:grid-cols-[0.5fr_2fr_1fr] lg:grid-cols-[0.5fr_2fr_1fr_1fr_1fr] gap-3 items-start border-2 border-gray-200 p-5 md:p-8 my-3 md:my-4 text-xs sm:text-sm text-gray-700'
          >

            {/* Parcel Image */}
            <img
              className='w-12'
              src={assets.parcel_icon}
              alt="Parcel"
            />

            {/* Order Details */}
            <div>

              <p className='font-medium'>
                {order.items.map((item, i) => (
                  <span key={i}>
                    {item.name} x {item.quantity} ({item.size})
                    {i !== order.items.length - 1 && ", "}
                  </span>
                ))}
              </p>

              <p className='mt-3 font-medium'>
                {order.address.firstName} {order.address.lastName}
              </p>

              <div>
                <p>{order.address.street}</p>

                <p>
                  {order.address.city}, {order.address.state},{" "}
                  {order.address.country}, {order.address.zipcode}
                </p>
              </div>

              <p>{order.address.phone}</p>

            </div>

            {/* Order Info */}
            <div>

              <p>Items : {order.items.length}</p>

              <p>Method : {order.paymentMethod}</p>

              <p>
                Payment : {order.payment ? "Done" : "Pending"}
              </p>

              <p>
                Date : {new Date(order.date).toLocaleDateString()}
              </p>

            </div>

            {/* Amount */}
            <p className='text-sm font-medium'>
              {currency} {order.amount}
            </p>

            {/* Status */}
            <select
              onChange={(event)=>statusHandler(event,order._id)}
              Value={order.status}
              className='p-2 font-semibold border rounded'
              
            >
              <option value="Order Placed">Order Placed</option>
              <option value="Packing">Packing</option>
              <option value="Shipped">Shipped</option>
              <option value="Out for delivery">Out for delivery</option>
              <option value="Delivered">Delivered</option>
            </select>

          </div>

        ))}
      </div>

    </div>
  )
}

export default Orders