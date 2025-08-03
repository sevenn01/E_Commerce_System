import React, { useState, useEffect } from 'react';
import { getOrders, updateOrder, addOrder, deleteOrder, initializeDataStore } from '../services/dataService';

function Orders() {
  // State for orders and filters
  const [orders, setOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showCreateOrderModal, setShowCreateOrderModal] = useState(false);
  const [newOrder, setNewOrder] = useState({
    customer: '',
    email: '',
    phone: '',
    address: '',
    paymentMethod: 'Credit Card',
    notes: '',
    items: [{ name: '', quantity: 1, price: 0 }]
  });
  const [isLoading, setIsLoading] = useState(true);
  
  // Load orders from local storage on component mount
  useEffect(() => {
    initializeDataStore();
    loadOrders();
  }, []);
  
  const loadOrders = () => {
    setIsLoading(true);
    try {
      const loadedOrders = getOrders();
      setOrders(loadedOrders);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Filter orders based on search term and status
  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         order.customer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === '' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Handle opening order details
  const handleViewOrder = (order) => {
    setSelectedOrder(order);
    setShowOrderDetails(true);
  };
  // Handle Delete order 
  const handleDeleteOrder = (orderId) => {
    try {
      deleteOrder(orderId);
      loadOrders();
    } catch (error) {
      console.error('Error deleting order:', error);
    }
  }
  // Handle updating order status
  const handleUpdateStatus = (orderId, newStatus) => {
    try {
      // Update order in local storage
      const orderToUpdate = orders.find(order => order.id === orderId);
      if (orderToUpdate) {
        const updatedOrder = { ...orderToUpdate, status: newStatus };
        updateOrder(updatedOrder);
        
        // Update state
        setOrders(orders.map(order => 
          order.id === orderId ? updatedOrder : order
        ));
        
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder(updatedOrder);
        }
      }
    } catch (error) {
      console.error('Error updating order status:', error);
    }
  };
  
  // Handle creating a new order
  const handleCreateOrder = () => {
    setNewOrder({
      customer: '',
      email: '',
      phone: '',
      address: '',
      paymentMethod: 'Credit Card',
      notes: '',
      items: [{ name: '', quantity: 1, price: 0 }]
    });
    setShowCreateOrderModal(true);
  };
  
  // Handle closing create order modal
  const handleCloseCreateOrder = () => {
    setShowCreateOrderModal(false);
  };
  
  // Handle input change for new order
  const handleOrderInputChange = (e) => {
    const { name, value } = e.target;
    setNewOrder(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  // Handle item change
  const handleItemChange = (index, field, value) => {
    const updatedItems = [...newOrder.items];
    updatedItems[index] = {
      ...updatedItems[index],
      [field]: field === 'quantity' || field === 'price' ? parseFloat(value) || 0 : value
    };
    if (field === 'quantity' || field === 'price') {
      updatedItems[index].total = (updatedItems[index].quantity * updatedItems[index].price).toFixed(2);
    }
    setNewOrder(prev => ({
      ...prev,
      items: updatedItems
    }));
  };
  
  // Add new item
  const handleAddItem = () => {
    setNewOrder(prev => ({
      ...prev,
      items: [...prev.items, { name: '', quantity: 1, price: 0, total: '0.00' }]
    }));
  };
  
  // Remove item
  const handleRemoveItem = (index) => {
    if (newOrder.items.length > 1) {
      setNewOrder(prev => ({
        ...prev,
        items: prev.items.filter((_, i) => i !== index)
      }));
    }
  };
  
  // Calculate total
  const calculateTotal = () => {
    return newOrder.items.reduce((sum, item) => sum + (item.quantity * item.price), 0).toFixed(2);
  };
  
  // Handle saving new order
  const handleSaveOrder = () => {
    // Validate required fields
    if (!newOrder.customer || !newOrder.email || !newOrder.phone) {
      alert('Please fill in all required customer fields');
      return;
    }
    
    if (newOrder.items.some(item => !item.name || item.quantity <= 0 || item.price <= 0)) {
      alert('Please ensure all items have valid names, quantities, and prices');
      return;
    }
    
    // Generate new order ID
    const newId = 'ORD-' + Date.now();
    
    // Create order object
    const orderToAdd = {
      id: newId,
      customer: newOrder.customer,
      email: newOrder.email,
      phone: newOrder.phone,
      address: newOrder.address,
      date: new Date().toISOString().split('T')[0],
      total: '$' + calculateTotal(),
      status: 'Pending',
      paymentMethod: newOrder.paymentMethod,
      notes: newOrder.notes,
      items: newOrder.items.map(item => ({
        ...item,
        total: '$' + (item.quantity * item.price).toFixed(2)
      }))
    };
    
    // Add order to local storage
    addOrder(orderToAdd);
    
    // Reload orders
    loadOrders();
    
    // Close modal
    handleCloseCreateOrder();
  };

  return (
    <div className="p-4 md:p-6 space-y-4 md:space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0">
        <h1 className="text-xl md:text-2xl font-semibold text-gray-800">Orders</h1>
        <button 
          onClick={handleCreateOrder}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center w-full sm:w-auto justify-center sm:justify-start"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Create New Order
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        <>
          {/* Filters */}
          <div className="bg-white rounded-lg shadow p-4 md:p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="search" className="block w-full flex items-center text-sm font-medium text-gray-700 mb-1">Search</label>
                <input
                  type="text"
                  id="search"
                  className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Search by order ID or customer"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="status" className="block w-full flex items-center  text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  id="status"
                  className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Processing">Processing</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
              <div>
                <label htmlFor="dateRange" className="block w-full flex items-center  text-sm font-medium text-gray-700 mb-1">Date Range</label>
                <select
                  id="dateRange"
                  className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                  <option value="custom">Custom Range</option>
                </select>
              </div>
            </div>
          </div>

          {/* Orders Table */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 md:px-6 py-2 md:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                    <th className="px-3 md:px-6 py-2 md:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                    <th className="hidden md:table-cell px-3 md:px-6 py-2 md:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="hidden md:table-cell px-3 md:px-6 py-2 md:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                    <th className="px-3 md:px-6 py-2 md:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-3 md:px-6 py-2 md:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-3 md:px-6 py-4 text-center text-sm text-gray-500">
                        No orders found. Try adjusting your search or filter.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => (
                      <tr key={order.id}>
                        <td className="px-3 md:px-6 py-2 md:py-4 whitespace-nowrap text-xs md:text-sm font-medium text-blue-600">{order.id}</td>
                        <td className="px-3 md:px-6 py-2 md:py-4 whitespace-nowrap text-xs md:text-sm text-gray-800">{order.customer}</td>
                        <td className="hidden md:table-cell px-3 md:px-6 py-2 md:py-4 whitespace-nowrap text-xs md:text-sm text-gray-600">{order.date}</td>
                        <td className="hidden md:table-cell px-3 md:px-6 py-2 md:py-4 whitespace-nowrap text-xs md:text-sm text-gray-600">{order.total}</td>
                        <td className="px-3 md:px-6 py-2 md:py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                            ${order.status === 'Delivered' ? 'bg-green-100 text-green-800' : 
                              order.status === 'Processing' ? 'bg-blue-100 text-blue-800' : 
                              order.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'}`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="px-3 md:px-6 py-2 md:py-4 whitespace-nowrap text-xs md:text-sm font-medium">
                          <button 
                            onClick={() => handleViewOrder(order)}
                            className="text-blue-600 hover:text-blue-900 mr-2 md:mr-3"
                          >
                            View
                          </button>
                          <button className="text-blue-600 hover:text-blue-900 mr-2 md:mr-3">
                            Edit
                          </button>
                          <button 
                            onClick={() => handleDeleteOrder(order.id)}
                            className="text-blue-600 hover:text-blue-900 ">
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Order Details Modal */}
      {showOrderDetails && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-4 md:p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-lg md:text-xl font-semibold text-gray-800">Order Details - {selectedOrder.id}</h2>
                <button 
                  onClick={() => setShowOrderDetails(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="p-4 md:p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-4 md:mb-6">
                <div>
                  <h3 className="text-xs md:text-sm font-medium text-gray-500 mb-2">Customer Information</h3>
                  <p className="text-xs md:text-sm font-medium text-gray-800">{selectedOrder.customer}</p>
                  <p className="text-xs md:text-sm text-gray-600">{selectedOrder.email}</p>
                  <p className="text-xs md:text-sm text-gray-600">{selectedOrder.phone}</p>
                  <p className="text-xs md:text-sm text-gray-600">{selectedOrder.address}</p>
                </div>
                <div>
                  <h3 className="text-xs md:text-sm font-medium text-gray-500 mb-2">Order Information</h3>
                  <p className="text-xs md:text-sm"><span className="font-medium">Date:</span> {selectedOrder.date}</p>
                  <p className="text-xs md:text-sm"><span className="font-medium">Payment Method:</span> {selectedOrder.paymentMethod}</p>
                  <p className="text-xs md:text-sm"><span className="font-medium">Status:</span> 
                    <span className={`ml-1 px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${selectedOrder.status === 'Delivered' ? 'bg-green-100 text-green-800' : 
                        selectedOrder.status === 'Processing' ? 'bg-blue-100 text-blue-800' : 
                        selectedOrder.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'}`}>
                      {selectedOrder.status}
                    </span>
                  </p>
                  {selectedOrder.notes && (
                    <p className="text-xs md:text-sm mt-2"><span className="font-medium">Notes:</span> {selectedOrder.notes}</p>
                  )}
                </div>
              </div>
              
              <h3 className="text-xs md:text-sm font-medium text-gray-700 mb-2">Order Items</h3>
              <div className="overflow-x-auto mb-4 md:mb-6">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
                      <th className="px-2 md:px-4 py-2 md:py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                      <th className="px-2 md:px-4 py-2 md:py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                      <th className="px-2 md:px-4 py-2 md:py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {selectedOrder.items.map((item, index) => (
                      <tr key={index}>
                        <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-800">{item.name}</td>
                        <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-800 text-right">{item.quantity}</td>
                        <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-800 text-right">{item.price}</td>
                        <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-800 text-right">{item.total}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan="3" className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm font-bold text-gray-900 text-right">Total</td>
                      <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm font-bold text-gray-900 text-right">{selectedOrder.total}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              
              <div className="border-t border-gray-200 pt-4">
                <h3 className="text-xs md:text-sm font-medium text-gray-700 mb-2">Update Order Status</h3>
                <div className="flex flex-wrap gap-2">
                  <button 
                    onClick={() => handleUpdateStatus(selectedOrder.id, 'Pending')}
                    className={`px-3 py-1 rounded-full text-xs font-medium ${selectedOrder.status === 'Pending' ? 'bg-yellow-500 text-white' : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'}`}
                  >
                    Pending
                  </button>
                  <button 
                    onClick={() => handleUpdateStatus(selectedOrder.id, 'Processing')}
                    className={`px-3 py-1 rounded-full text-xs font-medium ${selectedOrder.status === 'Processing' ? 'bg-blue-500 text-white' : 'bg-blue-100 text-blue-800 hover:bg-blue-200'}`}
                  >
                    Processing
                  </button>
                  <button 
                    onClick={() => handleUpdateStatus(selectedOrder.id, 'Delivered')}
                    className={`px-3 py-1 rounded-full text-xs font-medium ${selectedOrder.status === 'Delivered' ? 'bg-green-500 text-white' : 'bg-green-100 text-green-800 hover:bg-green-200'}`}
                  >
                    Delivered
                  </button>
                  <button 
                    onClick={() => handleUpdateStatus(selectedOrder.id, 'Cancelled')}
                    className={`px-3 py-1 rounded-full text-xs font-medium ${selectedOrder.status === 'Cancelled' ? 'bg-red-500 text-white' : 'bg-red-100 text-red-800 hover:bg-red-200'}`}
                  >
                    Cancelled
                  </button>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row sm:justify-end space-y-3 sm:space-y-0 sm:space-x-4 mt-6">
                <button className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded-lg flex items-center justify-center sm:justify-start">
                  <svg className="w-4 h-4 md:w-5 md:h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                  Print Order
                </button>
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center justify-center sm:justify-start">
                  <svg className="w-4 h-4 md:w-5 md:h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Download Invoice
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Orders;