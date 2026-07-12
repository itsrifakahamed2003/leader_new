import React, { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { backendUrl, currency } from '../App'
import { toast } from 'react-toastify'
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts'

const DAY_MS = 24 * 60 * 60 * 1000
const ACCENT = '#2a78d6'
const GRID = '#e1e0d9'
const AXIS = '#c3c2b7'
const MUTED = '#898781'

const RANGE_OPTIONS = [
  { key: '7d', label: 'Last 7 days', days: 7 },
  { key: '30d', label: 'Last 30 days', days: 30 },
  { key: '90d', label: 'Last 90 days', days: 90 },
  { key: 'all', label: 'All time', days: null },
]

// One hue, monotone lightness — position in the fulfillment pipeline, not a category
const STATUS_PIPELINE = ['Order Placed', 'Packing', 'Shipped', 'Out for delivery', 'Delivered']
const STATUS_COLORS = ['#86b6ef', '#5598e7', '#2a78d6', '#1c5cab', '#104281']

const formatCompact = (n) => {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M'
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K'
  return Math.round(n).toLocaleString()
}

const StatTile = ({ label, value }) => (
  <div className='border border-gray-200 rounded p-4 bg-white'>
    <p className='text-xs text-gray-500'>{label}</p>
    <p className='text-2xl font-semibold text-gray-900 mt-1'>{value}</p>
  </div>
)

const ValueTooltip = ({ active, payload, label, unit, prefix }) => {
  if (!active || !payload?.length) return null
  return (
    <div className='bg-white border border-gray-200 rounded px-3 py-2 shadow-sm text-xs'>
      <p className='text-gray-500 mb-1'>{label}</p>
      <p className='text-gray-900 font-semibold'>
        {prefix}{payload[0].value.toLocaleString()}{unit ? ` ${unit}` : ''}
      </p>
    </div>
  )
}

const Reports = ({ token }) => {

  const [orders, setOrders] = useState([])
  const [range, setRange] = useState('30d')
  const [now] = useState(() => Date.now())

  const fetchAllOrders = async () => {
    if (!token) return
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

  useEffect(() => {
    fetchAllOrders()
  }, [token])

  const filteredOrders = useMemo(() => {
    const opt = RANGE_OPTIONS.find(r => r.key === range)
    if (!opt?.days) return orders
    const cutoff = now - opt.days * DAY_MS
    return orders.filter(o => o.date >= cutoff)
  }, [orders, range, now])

  const kpis = useMemo(() => {
    const totalRevenue = filteredOrders.reduce((sum, o) => sum + (o.amount || 0), 0)
    const totalOrders = filteredOrders.length
    const avgOrderValue = totalOrders ? totalRevenue / totalOrders : 0
    const delivered = filteredOrders.filter(o => o.status === 'Delivered').length
    const deliveredRate = totalOrders ? (delivered / totalOrders) * 100 : 0
    return { totalRevenue, totalOrders, avgOrderValue, deliveredRate }
  }, [filteredOrders])

  const revenueTrend = useMemo(() => {
    const byDay = new Map()
    for (const o of filteredOrders) {
      const d = new Date(o.date)
      const key = d.toDateString()
      const existing = byDay.get(key)
      if (existing) {
        existing.revenue += o.amount || 0
      } else {
        const dayStart = new Date(o.date)
        dayStart.setHours(0, 0, 0, 0)
        byDay.set(key, { dateMs: dayStart.getTime(), revenue: o.amount || 0 })
      }
    }
    return [...byDay.values()]
      .sort((a, b) => a.dateMs - b.dateMs)
      .map(d => ({
        date: new Date(d.dateMs).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        revenue: d.revenue
      }))
  }, [filteredOrders])

  const statusBreakdown = useMemo(() => {
    return STATUS_PIPELINE.map((status, i) => ({
      status,
      count: filteredOrders.filter(o => o.status === status).length,
      fill: STATUS_COLORS[i]
    }))
  }, [filteredOrders])

  const topProducts = useMemo(() => {
    const qtyMap = new Map()
    for (const o of filteredOrders) {
      for (const item of o.items || []) {
        qtyMap.set(item.name, (qtyMap.get(item.name) || 0) + Number(item.quantity || 0))
      }
    }
    return [...qtyMap.entries()]
      .map(([name, quantity]) => ({ name, quantity }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5)
  }, [filteredOrders])

  const recentOrders = useMemo(() => {
    return [...filteredOrders].sort((a, b) => b.date - a.date).slice(0, 8)
  }, [filteredOrders])

  return (
    <div>
      <h3 className='text-lg font-semibold mb-4'>Reports</h3>

      {/* Date range filter — one row, scopes every chart and stat below it */}
      <div className='flex flex-wrap gap-2 mb-6'>
        {RANGE_OPTIONS.map(opt => (
          <button
            key={opt.key}
            onClick={() => setRange(opt.key)}
            className={`px-3 py-1.5 text-xs sm:text-sm rounded border transition-colors ${
              range === opt.key ? 'active' : 'border-gray-300 text-gray-600'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* KPI row */}
      <div className='grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6'>
        <StatTile label='Total revenue' value={`${currency} ${formatCompact(kpis.totalRevenue)}`} />
        <StatTile label='Total orders' value={kpis.totalOrders.toLocaleString()} />
        <StatTile label='Avg order value' value={`${currency} ${formatCompact(kpis.avgOrderValue)}`} />
        <StatTile label='Delivered rate' value={`${kpis.deliveredRate.toFixed(0)}%`} />
      </div>

      {/* Revenue trend */}
      <div className='border border-gray-200 rounded p-4 bg-white mb-6'>
        <h4 className='text-sm font-semibold text-gray-800 mb-4'>Revenue trend</h4>
        {revenueTrend.length === 0 ? (
          <p className='text-sm text-gray-400 text-center py-16'>No orders in this range</p>
        ) : (
          <ResponsiveContainer width='100%' height={280}>
            <AreaChart data={revenueTrend} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id='revenueFill' x1='0' y1='0' x2='0' y2='1'>
                  <stop offset='0%' stopColor={ACCENT} stopOpacity={0.1} />
                  <stop offset='100%' stopColor={ACCENT} stopOpacity={0.1} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={GRID} vertical={false} />
              <XAxis dataKey='date' tick={{ fontSize: 11, fill: MUTED }} axisLine={{ stroke: AXIS }} tickLine={false} minTickGap={24} />
              <YAxis tick={{ fontSize: 11, fill: MUTED }} axisLine={false} tickLine={false} tickFormatter={formatCompact} width={40} />
              <Tooltip content={<ValueTooltip prefix={`${currency} `} />} cursor={{ stroke: AXIS, strokeWidth: 1 }} />
              <Area
                type='monotone'
                dataKey='revenue'
                stroke={ACCENT}
                strokeWidth={2}
                fill='url(#revenueFill)'
                dot={false}
                activeDot={{ r: 4, fill: ACCENT, stroke: '#fff', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Order status & top products */}
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6'>
        <div className='border border-gray-200 rounded p-4 bg-white'>
          <h4 className='text-sm font-semibold text-gray-800 mb-4'>Orders by status</h4>
          <ResponsiveContainer width='100%' height={260}>
            <BarChart data={statusBreakdown} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={GRID} vertical={false} />
              <XAxis dataKey='status' tick={{ fontSize: 9, fill: MUTED }} axisLine={{ stroke: AXIS }} tickLine={false} interval={0} />
              <YAxis tick={{ fontSize: 11, fill: MUTED }} axisLine={false} tickLine={false} allowDecimals={false} width={30} />
              <Tooltip content={<ValueTooltip unit='orders' />} cursor={{ fill: 'rgba(11,11,11,0.04)' }} />
              <Bar dataKey='count' radius={[4, 4, 0, 0]} maxBarSize={40}>
                {statusBreakdown.map(entry => (
                  <Cell key={entry.status} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className='border border-gray-200 rounded p-4 bg-white'>
          <h4 className='text-sm font-semibold text-gray-800 mb-4'>Top products</h4>
          {topProducts.length === 0 ? (
            <p className='text-sm text-gray-400 text-center py-16'>No product sales in this range</p>
          ) : (
            <ResponsiveContainer width='100%' height={260}>
              <BarChart data={topProducts} layout='vertical' margin={{ top: 10, right: 24, left: 12, bottom: 0 }}>
                <CartesianGrid stroke={GRID} horizontal={false} />
                <XAxis type='number' tick={{ fontSize: 11, fill: MUTED }} axisLine={false} tickLine={false} allowDecimals={false} />
                <YAxis type='category' dataKey='name' tick={{ fontSize: 11, fill: '#52514e' }} axisLine={false} tickLine={false} width={110} />
                <Tooltip content={<ValueTooltip unit='units' />} cursor={{ fill: 'rgba(11,11,11,0.04)' }} />
                <Bar dataKey='quantity' fill={ACCENT} radius={[0, 4, 4, 0]} maxBarSize={20} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Table view — keeps every plotted value reachable without hovering a chart */}
      <div className='border border-gray-200 rounded p-4 bg-white'>
        <h4 className='text-sm font-semibold text-gray-800 mb-4'>Recent orders in range</h4>
        <div className='overflow-x-auto'>
          <table className='w-full text-xs sm:text-sm text-left'>
            <thead>
              <tr className='text-gray-500 border-b border-gray-200'>
                <th className='py-2 pr-4 font-medium'>Date</th>
                <th className='py-2 pr-4 font-medium'>Customer</th>
                <th className='py-2 pr-4 font-medium'>Items</th>
                <th className='py-2 pr-4 font-medium'>Status</th>
                <th className='py-2 pr-4 font-medium text-right'>Amount</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map(order => (
                <tr key={order._id} className='border-b border-gray-100 text-gray-700'>
                  <td className='py-2 pr-4'>{new Date(order.date).toLocaleDateString()}</td>
                  <td className='py-2 pr-4'>{order.address?.firstName} {order.address?.lastName}</td>
                  <td className='py-2 pr-4'>{order.items?.length}</td>
                  <td className='py-2 pr-4'>{order.status}</td>
                  <td className='py-2 pr-4 text-right font-medium' style={{ fontVariantNumeric: 'tabular-nums' }}>
                    {currency} {order.amount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {recentOrders.length === 0 && (
            <p className='text-sm text-gray-400 text-center py-6'>No orders in this range</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default Reports
