/**
 * Data Service for managing local storage of application data
 * This service provides methods to load, save, and manage data for clients, orders, and products
 */

// Default data if nothing exists in local storage
const defaultData = {
  clients: [
    { id: '', name: '', email: '', phone: '', location: '', orders: [], totalSpent: 0, lastOrder: '' },
    ],
  orders: [
    { 
      id: 'ORD-001', 
      customer: 'John Smith', 
      date: '2023-08-01', 
      total: '$125.00', 
      status: 'Delivered',
      items: [
        { name: 'Fresh Salmon', quantity: '2 kg', price: '$15.00/kg', total: '$30.00' },
        { name: 'Tuna Steak', quantity: '1.5 kg', price: '$20.00/kg', total: '$30.00' },
        { name: 'Shrimp (Large)', quantity: '1 kg', price: '$25.00/kg', total: '$25.00' },
      ],
      address: '123 Main St, New York, NY 10001',
      phone: '(555) 123-4567',
      email: 'john.smith@example.com',
      paymentMethod: 'Credit Card',
      notes: 'Please deliver before noon.'
    },
    { 
      id: 'ORD-002', 
      customer: 'Sarah Johnson', 
      date: '2023-08-01', 
      total: '$85.50', 
      status: 'Processing',
      items: [
        { name: 'Cod Fillet', quantity: '1.5 kg', price: '$18.00/kg', total: '$27.00' },
        { name: 'Oysters', quantity: '12 pcs', price: '$2.50/pc', total: '$30.00' },
      ],
      address: '456 Oak Ave, Boston, MA 02108',
      phone: '(555) 234-5678',
      email: 'sarah.j@example.com',
      paymentMethod: 'PayPal',
      notes: ''
    },
    { 
      id: 'ORD-003', 
      customer: 'Michael Brown', 
      date: '2023-07-31', 
      total: '$210.75', 
      status: 'Pending',
      items: [
        { name: 'Lobster', quantity: '2 pcs', price: '$45.00/pc', total: '$90.00' },
        { name: 'Scallops', quantity: '1 kg', price: '$35.00/kg', total: '$35.00' },
        { name: 'Clams', quantity: '2 kg', price: '$15.00/kg', total: '$30.00' },
      ],
      address: '789 Pine Rd, Chicago, IL 60601',
      phone: '(555) 345-6789',
      email: 'mbrown@example.com',
      paymentMethod: 'Credit Card',
      notes: 'Call before delivery.'
    },
    { 
      id: 'ORD-004', 
      customer: 'Emma Wilson', 
      date: '2023-07-30', 
      total: '$45.00', 
      status: 'Delivered',
      items: [
        { name: 'Tilapia Fillet', quantity: '1.5 kg', price: '$12.00/kg', total: '$18.00' },
        { name: 'Mussels', quantity: '1 kg', price: '$10.00/kg', total: '$10.00' },
      ],
      address: '321 Beach Blvd, Miami, FL 33139',
      phone: '(555) 456-7890',
      email: 'emma.w@example.com',
      paymentMethod: 'Cash on Delivery',
      notes: ''
    },
    { 
      id: 'ORD-005', 
      customer: 'James Taylor', 
      date: '2023-07-29', 
      total: '$175.25', 
      status: 'Delivered',
      items: [
        { name: 'King Crab', quantity: '1 kg', price: '$65.00/kg', total: '$65.00' },
        { name: 'Halibut', quantity: '2 kg', price: '$22.00/kg', total: '$44.00' },
        { name: 'Sea Bass', quantity: '1.5 kg', price: '$25.00/kg', total: '$37.50' },
      ],
      address: '654 Harbor Dr, Seattle, WA 98101',
      phone: '(555) 567-8901',
      email: 'jtaylor@example.com',
      paymentMethod: 'Credit Card',
      notes: 'Leave with doorman if not home.'
    },
    { 
      id: 'ORD-006', 
      customer: 'Olivia Davis', 
      date: '2023-07-28', 
      total: '$95.50', 
      status: 'Cancelled',
      items: [
        { name: 'Swordfish Steak', quantity: '1 kg', price: '$30.00/kg', total: '$30.00' },
        { name: 'Squid', quantity: '1.5 kg', price: '$18.00/kg', total: '$27.00' },
      ],
      address: '987 Sunset Blvd, Los Angeles, CA 90069',
      phone: '(555) 678-9012',
      email: 'olivia.d@example.com',
      paymentMethod: 'Credit Card',
      notes: 'Customer cancelled due to travel plans.'
    },
  ],
  products: [
    {
      id: 'PRD-001',
      name: 'Fresh Atlantic Salmon',
      category: 'Fish',
      price: 15.00,
      stock: 45,
      unit: 'kg',
      image: 'https://images.unsplash.com/photo-1574781330855-d0db8cc6a79c?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      description: 'Premium Atlantic salmon, fresh caught and perfect for grilling or baking.',
      featured: true,
      discount: 0,
      tags: ['Fresh', 'Popular', 'Healthy']
    },
    {
      id: 'PRD-002',
      name: 'Wild-Caught Tuna Steak',
      category: 'Fish',
      price: 20.00,
      stock: 30,
      unit: 'kg',
      image: 'https://images.unsplash.com/photo-1603073163308-9654c3fb70b5?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      description: 'Wild-caught tuna steaks, perfect for searing or grilling. High in omega-3 fatty acids.',
      featured: false,
      discount: 0,
      tags: ['Wild-Caught', 'Premium']
    },
    {
      id: 'PRD-003',
      name: 'Large Shrimp',
      category: 'Shellfish',
      price: 25.00,
      stock: 50,
      unit: 'kg',
      image: 'https://images.unsplash.com/photo-1565680018160-d349b689f9cb?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      description: 'Large, succulent shrimp, perfect for grilling, sautéing, or adding to pasta dishes.',
      featured: true,
      discount: 10,
      tags: ['On Sale', 'Popular']
    },
    {
      id: 'PRD-004',
      name: 'Fresh Cod Fillet',
      category: 'Fish',
      price: 18.00,
      stock: 35,
      unit: 'kg',
      image: 'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      description: 'Mild and flaky cod fillets, ideal for fish and chips or baking with herbs.',
      featured: false,
      discount: 0,
      tags: ['Mild', 'Family Favorite']
    },
    {
      id: 'PRD-005',
      name: 'Fresh Oysters',
      category: 'Shellfish',
      price: 2.50,
      stock: 100,
      unit: 'piece',
      image: 'https://images.unsplash.com/photo-1466553556096-7e2c4ca157cc?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      description: 'Fresh, briny oysters harvested daily. Serve raw with lemon or mignonette sauce.',
      featured: true,
      discount: 0,
      tags: ['Luxury', 'Fresh Daily']
    },
    {
      id: 'PRD-006',
      name: 'Live Lobster',
      category: 'Shellfish',
      price: 45.00,
      stock: 15,
      unit: 'piece',
      image: 'https://images.unsplash.com/photo-1569494315581-13c95d45ec20?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      description: 'Live Maine lobsters, the ultimate seafood delicacy. Available in various sizes.',
      featured: false,
      discount: 0,
      tags: ['Premium', 'Special Occasion']
    },
  ],
  stats: {
    totalClients: 124,
    totalOrders: 124,
    pendingDelivery: 18,
    todaySales: 1240,
    monthlySales: 24500
  }
};

/**
 * Load data from local storage or use default data if not available
 * @param {string} key - The key to load data for (clients, orders, products, stats)
 * @returns {Array|Object} The loaded data
 */
const loadData = (key) => {
  try {
    const data = localStorage.getItem(`fishmarket_${key}`);
    return data ? JSON.parse(data) : defaultData[key];
  } catch (error) {
    console.error(`Error loading ${key} data:`, error);
    return defaultData[key];
  }
};

/**
 * Save data to local storage
 * @param {string} key - The key to save data for (clients, orders, products, stats)
 * @param {Array|Object} data - The data to save
 */
const saveData = (key, data) => {
  try {
    localStorage.setItem(`fishmarket_${key}`, JSON.stringify(data));
  } catch (error) {
    console.error(`Error saving ${key} data:`, error);
  }
};

/**
 * Initialize the data store with default values if not already present
 */
const initializeDataStore = () => {
  // Check if data exists, if not, initialize with default data
  if (!localStorage.getItem('fishmarket_clients')) {
    saveData('clients', defaultData.clients);
  }
  
  if (!localStorage.getItem('fishmarket_orders')) {
    saveData('orders', defaultData.orders);
  }
  
  if (!localStorage.getItem('fishmarket_products')) {
    saveData('products', defaultData.products);
  }
  
  if (!localStorage.getItem('fishmarket_stats')) {
    saveData('stats', defaultData.stats);
  }
};

// Client-related functions
const getClients = () => loadData('clients');
const saveClients = (clients) => saveData('clients', clients);
const addClient = (client) => {
  const clients = getClients();
  // Generate a new ID based on the highest existing ID
  const newId = clients.length > 0 ? Math.max(...clients.map(c => c.id)) + 1 : 1;
  const newClient = { ...client, id: newId };
  saveClients([...clients, newClient]);
  return newClient;
};
const updateClient = (updatedClient) => {
  const clients = getClients();
  const updatedClients = clients.map(client => 
    client.id === updatedClient.id ? updatedClient : client
  );
  saveClients(updatedClients);
  return updatedClient;
};
const deleteClient = (clientId) => {
  const clients = getClients();
  const filteredClients = clients.filter(client => client.id !== clientId);
  saveClients(filteredClients);
};

// Order-related functions
const getOrders = () => loadData('orders');
const saveOrders = (orders) => saveData('orders', orders);
const addOrder = (order) => {
  const orders = getOrders();
  // Generate a new order ID
  const orderCount = orders.length + 1;
  const newId = `ORD-${String(orderCount).padStart(3, '0')}`;
  const newOrder = { ...order, id: newId };
  saveOrders([...orders, newOrder]);
  return newOrder;
};
const updateOrder = (updatedOrder) => {
  const orders = getOrders();
  const updatedOrders = orders.map(order => 
    order.id === updatedOrder.id ? updatedOrder : order
  );
  saveOrders(updatedOrders);
  return updatedOrder;
};
const deleteOrder = (orderId) => {
  const orders = getOrders();
  const filteredOrders = orders.filter(order => order.id !== orderId);
  saveOrders(filteredOrders);
};

// Product-related functions
const getProducts = () => loadData('products');
const saveProducts = (products) => saveData('products', products);
const addProduct = (product) => {
  const products = getProducts();
  // Generate a new product ID
  const productCount = products.length + 1;
  const newId = `PRD-${String(productCount).padStart(3, '0')}`;
  const newProduct = { ...product, id: newId };
  saveProducts([...products, newProduct]);
  return newProduct;
};
const updateProduct = (updatedProduct) => {
  const products = getProducts();
  const updatedProducts = products.map(product => 
    product.id === updatedProduct.id ? updatedProduct : product
  );
  saveProducts(updatedProducts);
  return updatedProduct;
};
const deleteProduct = (productId) => {
  const products = getProducts();
  const filteredProducts = products.filter(product => product.id !== productId);
  saveProducts(filteredProducts);
};

// Stats-related functions
const getStats = () => loadData('stats');
const updateStats = (stats) => saveData('stats', stats);

// Export all functions
export {
  initializeDataStore,
  getClients,
  saveClients,
  addClient,
  updateClient,
  deleteClient,
  getOrders,
  saveOrders,
  addOrder,
  updateOrder,
  deleteOrder,
  getProducts,
  saveProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  getStats,
  updateStats
};