import React, { useState, useEffect } from 'react';
import { getOrders, getProducts, getStats, initializeDataStore } from '../services/dataService';

function Dashboard() {
  // State for dashboard data
  const [statsData, setStatsData] = useState({
    totalOrders: 0,
    pendingDelivery: 0,
    todaySales: 0,
    monthlySales: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize data and load from local storage
  useEffect(() => {
    // Initialize data store if needed
    initializeDataStore();
    
    // Load stats
    const stats = getStats();
    setStatsData(stats);
    
    // Load recent orders (last 5)
    const orders = getOrders();
    setRecentOrders(orders.slice(0, 5));
    
    // Calculate top products (this would normally come from analytics)
    // For now, we'll just use the sample data
    setTopProducts([
      { name: 'Fresh Salmon', sales: 124, revenue: '$3,720' },
      { name: 'Tuna Steak', sales: 98, revenue: '$2,940' },
      { name: 'Cod Fillet', sales: 85, revenue: '$1,700' },
      { name: 'Shrimp (Large)', sales: 72, revenue: '$1,440' },
    ]);
    
    setIsLoading(false);
  }, []);

  // Format stats for display
  const stats = [
    { 
      name: 'Total Orders', 
      value: statsData.totalOrders.toString(), 
      icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' 
    },
    { 
      name: 'Pending Delivery', 
      value: statsData.pendingDelivery.toString(), 
      icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' 
    },
    { 
      name: 'Today\'s Sales', 
      value: `$${statsData.todaySales.toLocaleString()}`, 
      icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' 
    },
    { 
      name: 'Monthly Sales', 
      value: `$${statsData.monthlySales.toLocaleString()}`, 
      icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' 
    },
  ];

  return (
    <div className="p-4 md:p-6 space-y-4 md:space-y-6">
      <h1 className="w-full flex text-xl md:text-2xl font-semibold text-gray-800">Dashboard</h1>
      
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {stats.map((stat, index) => (
              <div key={index} className="bg-white rounded-lg shadow p-4 md:p-6 transition-all hover:shadow-md border-l-4 border-blue-500">
                <div className="flex items-center justify-between gap-1 max-[640px]:gap-4">
                  <div className="icon p-2 md:p-3 rounded-full bg-blue-50 text-blue-600">
                    <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={stat.icon} />
                    </svg>
                  </div>
                  <div className="w-full content  md:ml-4 max-[640px]: flex flex-col justify-end max-[640px]:flex-row max-[640px]:items-center max-[640px]:justify-between">
                    <h2 className="text-xs flex justify-end md:text-sm font-medium text-gray-500">{stat.name}</h2>
                    <p className="text-base flex justify-end md:text-xl font-semibold text-gray-800">{stat.value}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
            {/* Sales Chart */}
            <div className="bg-white rounded-lg shadow p-4 md:p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-base md:text-lg font-medium text-gray-700">Sales Overview</h2>
                <a href="/analytics" className="text-sm text-blue-600 hover:text-blue-800">View Details</a>
              </div>
              <div className="h-48 md:h-64 bg-gray-50 rounded flex items-center justify-center">
                <p className="text-gray-400">Sales Chart Placeholder</p>
              </div>
            </div>

            {/* Top Products */}
            <div className="bg-white rounded-lg shadow p-4 md:p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-base md:text-lg font-medium text-gray-700">Top Selling Products</h2>
                <a href="/products" className="text-sm text-blue-600 hover:text-blue-800">View All</a>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead>
                    <tr>
                      <th className="px-3 md:px-4 py-2 md:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                      <th className="px-3 md:px-4 py-2 md:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sales</th>
                      <th className="px-3 md:px-4 py-2 md:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {topProducts.map((product, index) => (
                      <tr key={index}>
                        <td className="px-3 md:px-4 py-2 md:py-3 whitespace-nowrap text-xs md:text-sm font-medium text-gray-800">{product.name}</td>
                        <td className="px-3 md:px-4 py-2 md:py-3 whitespace-nowrap text-xs md:text-sm text-gray-600">{product.sales} units</td>
                        <td className="px-3 md:px-4 py-2 md:py-3 whitespace-nowrap text-xs md:text-sm text-gray-600">{product.revenue}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Recent Orders */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-4 md:px-6 py-3 md:py-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-base md:text-lg font-medium text-gray-700">Recent Orders</h2>
              <a href="/orders" className="text-sm text-blue-600 hover:text-blue-800">View All</a>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 md:px-6 py-2 md:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                    <th className="px-3 md:px-6 py-2 md:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                    <th className="hidden md:table-cell px-3 md:px-6 py-2 md:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-3 md:px-6 py-2 md:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                    <th className="px-3 md:px-6 py-2 md:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-3 md:px-6 py-2 md:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="px-3 md:px-6 py-2 md:py-4 whitespace-nowrap text-xs md:text-sm font-medium text-blue-600">{order.id}</td>
                      <td className="px-3 md:px-6 py-2 md:py-4 whitespace-nowrap text-xs md:text-sm text-gray-800">{order.customer}</td>
                      <td className="hidden md:table-cell px-3 md:px-6 py-2 md:py-4 whitespace-nowrap text-xs md:text-sm text-gray-600">{order.date}</td>
                      <td className="px-3 md:px-6 py-2 md:py-4 whitespace-nowrap text-xs md:text-sm text-gray-600">{order.total}</td>
                      <td className="px-3 md:px-6 py-2 md:py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                          ${order.status === 'Delivered' ? 'bg-green-100 text-green-800' : 
                            order.status === 'Processing' ? 'bg-blue-100 text-blue-800' : 
                            'bg-yellow-100 text-yellow-800'}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-3 md:px-6 py-2 md:py-4 whitespace-nowrap text-xs md:text-sm text-gray-600">
                        <a href={`/orders/${order.id}`} className="text-blue-600 hover:text-blue-900">View</a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Dashboard;