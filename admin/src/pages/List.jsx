import React, { useEffect, useState } from 'react';
import axios from "axios";
import { toast } from 'react-toastify';
import { backendUrl, currency } from '../App';

const List = ({ token }) => {

  const [list, setList] = useState([]);
  const [editStockId, setEditStockId] = useState(null);
  const [editStockValues, setEditStockValues] = useState({});

  const fetchList = async () => {
    try {
      const response = await axios.get(backendUrl + '/api/product/list');
      if (response.data.success) {
        setList(response.data.products);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.message);
    }
  };

  const removeProduct = async (id) => {
    try {
      const response = await axios.post(
        backendUrl + '/api/product/remove',
        { id },
        { headers: { token } }
      );
      if (response.data.success) {
        toast.success(response.data.message);
        fetchList();
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  const openEditStock = (item) => {
    setEditStockId(item._id);
    setEditStockValues({ ...(item.stock || {}) });
  };

  const saveStock = async (productId) => {
    try {
      const response = await axios.post(
        backendUrl + '/api/product/update-stock',
        { productId, stock: editStockValues },
        { headers: { token } }
      );
      if (response.data.success) {
        toast.success(response.data.message);
        setEditStockId(null);
        fetchList();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  const stockSummary = (stock, sizes) => {
    if (!stock || Object.keys(stock).length === 0) return <span className='text-gray-400'>—</span>;
    return (
      <span className='text-xs'>
        {sizes.map(s => (
          <span key={s} className={`mr-1 ${(stock[s] ?? 0) === 0 ? 'text-red-500' : 'text-green-700'}`}>
            {s}:{stock[s] ?? 0}
          </span>
        ))}
      </span>
    );
  };

  useEffect(() => {
    fetchList();
  }, []);

  return (
    <>
      <p className='mb-2'>All Products List</p>

      <div className='flex flex-col gap-2'>

        {/* HEADER */}
        <div className='hidden md:grid grid-cols-[1fr_3fr_1fr_1fr_1fr_1fr] items-center py-1 px-2 border bg-gray-100 text-sm'>
          <b>Image</b>
          <b>Name</b>
          <b>Category</b>
          <b>Price</b>
          <b>Stock</b>
          <b className='text-center'>Action</b>
        </div>

        {/* LIST */}
        {list.map((item, index) => (
          <div key={index} className='flex flex-col border text-sm'>
            <div className='grid grid-cols-[1fr_3fr_1fr] md:grid-cols-[1fr_3fr_1fr_1fr_1fr_1fr] items-center gap-2 py-1 px-2'>
              <img className='w-12' src={item.image?.[0] || ''} alt="" />
              <p>{item.name}</p>
              <p>{item.category}</p>
              <p>{currency}{item.price}</p>
              <div>
                {stockSummary(item.stock, item.sizes || [])}
              </div>
              <div className='flex gap-2 justify-center'>
                <button
                  onClick={() => editStockId === item._id ? setEditStockId(null) : openEditStock(item)}
                  className='text-xs bg-blue-500 text-white px-2 py-1 rounded'
                >
                  {editStockId === item._id ? 'Cancel' : 'Stock'}
                </button>
                <p
                  onClick={() => removeProduct(item._id)}
                  className='cursor-pointer text-lg leading-none'
                >
                  X
                </p>
              </div>
            </div>

            {/* Inline stock editor */}
            {editStockId === item._id && (
              <div className='px-4 py-3 bg-gray-50 border-t flex flex-wrap gap-4 items-end'>
                {(item.sizes || []).map(s => (
                  <div key={s} className='flex items-center gap-1'>
                    <label className='text-xs font-medium w-8'>{s}</label>
                    <input
                      type='number'
                      min='0'
                      value={editStockValues[s] ?? 0}
                      onChange={e => setEditStockValues(prev => ({ ...prev, [s]: Number(e.target.value) }))}
                      className='w-16 px-2 py-1 border text-sm'
                    />
                  </div>
                ))}
                <button
                  onClick={() => saveStock(item._id)}
                  className='bg-black text-white text-xs px-3 py-1'
                >
                  Save
                </button>
              </div>
            )}
          </div>
        ))}

      </div>
    </>
  );
};

export default List;
