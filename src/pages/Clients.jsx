import React, { useState, useEffect } from 'react';
import { getClients, addClient, updateClient, deleteClient, initializeDataStore } from '../services/dataService';

function Clients() {
  // State for clients and search/filter
  const [clients, setClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('All');
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [showAddClientModal, setShowAddClientModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [newClient, setNewClient] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    address: '',
    notes: ''
  });
  const [isLoading, setIsLoading] = useState(true);
  const [nbOfClients, setNbOfClients] = useState(0);
  
  // Load clients from local storage
  useEffect(() => {
    initializeDataStore();
    loadClients();
 
  }, []);
  
  const loadClients = () => {
    setIsLoading(true);
    const loadedClients = getClients();
    setClients(loadedClients);
    setIsLoading(false);
    
  };
  
  useEffect(() => {
    handleNbOfClients(clients);
  }, [clients])

  const handleNbOfClients = (cli) => {
      setNbOfClients(cli.length);
    }
  // Get unique locations for filter dropdown
  const uniqueLocations = ['All', ...new Set(clients.map(client => client.location))];

  // Filter clients based on search term and location
  const filteredClients = clients.filter(client => {
    const matchesSearch = 
      client.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.phone?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLocation = locationFilter === 'All' || client.location === locationFilter;
    return matchesSearch && matchesLocation;
  });

  // Handle showing invoice modal
  const handleShowInvoice = (client) => {
    setSelectedClient(client);
    setShowInvoiceModal(true);
  };

  // Handle closing invoice modal
  const handleCloseInvoice = () => {
    setShowInvoiceModal(false);
    setSelectedClient(null);
  };
  
  // Handle showing details modal
  const handleShowDetails = (client) => {
    setSelectedClient(client);
    setShowDetailsModal(true);
  };

  const handleCloseDetails = () => {
    setShowDetailsModal(false);
    setSelectedClient(null);
  };
  
  // Handle showing add client modal
  const handleShowAddClient = () => {
    setNewClient({
      name: '',
      email: '',
      phone: '',
      location: '',
      address: '',
      notes: '',
      totalOrders: 0,
      totalSpent: 0,
      lastOrder: ''
    });
    setShowAddClientModal(true);
  };
  
  // Handle closing add client modal
  const handleCloseAddClient = () => {
    setShowAddClientModal(false);
  };
  
  // Handle input change for new client
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewClient(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  // Handle adding a new client
  const handleAddClient = () => {
    // Validate required fields
    if (!newClient.name || !newClient.email || !newClient.phone) {
      alert('Please fill in all required fields (Name, Email, Phone)');
      return;
    }
    
    // Add client to local storage
    addClient(newClient);
    
    // Reload clients
    loadClients();
    
    // Close modal
    handleCloseAddClient();
  };
  //Handle delete client
  const handleDeleteClient = (clientId) => {
    deleteClient(clientId);
    loadClients();
  };

  // Handle printing invoice
  const handlePrint = () => {
    window.print();
  };
  
  // Handle downloading PDF
  const handleDownloadPDF = () => {
    // Create a simple PDF content
    const invoiceContent = `
INVOICE

Ocean Fresh Seafood
123 Harbor Street
Seaport City, SC 12345
Phone: (555) 123-4567
Email: info@oceanfresh.com

Bill To:
${selectedClient.name}
${selectedClient.email}
${selectedClient.phone}
${selectedClient.address || 'Address not provided'}

Invoice Number: INV-${selectedClient.id}-${Math.floor(Math.random() * 1000)}
Date: ${new Date().toISOString().split('T')[0]}
Due Date: ${new Date(new Date().setDate(new Date().getDate() + 30)).toISOString().split('T')[0]}

Items:
- Fresh Salmon (2 kg) - $15.00/kg = $30.00
- Tuna Steak (1.5 kg) - $20.00/kg = $30.00
- Shrimp Large (1 kg) - $25.00/kg = $25.00

Subtotal: $85.00
Tax (8%): $6.80
Total: $91.80

Payment Information:
Bank: Ocean Bank
Account: 1234567890
Routing: 987654321

Please make payment within 30 days.
    `;
    
    // Create and download the file
    const blob = new Blob([invoiceContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `invoice-${selectedClient.name.replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="p-4 md:p-6 space-y-4 md:space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-xl md:text-2xl font-semibold text-gray-800">Clients</h1>
        <button 
          onClick={handleShowAddClient}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Add New Client
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        <>
          {/* Filters */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">Search</label>
                <input
                  type="text"
                  id="search"
                  className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Search by name, email or phone"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <select
                  id="location"
                  className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                >
                  {uniqueLocations.map((location) => (
                    <option key={location} value={location}>{location}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="orderStatus" className="block text-sm font-medium text-gray-700 mb-1">Order Status</label>
                <select
                  id="orderStatus"
                  className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                >
                  <option value="">All Statuses</option>
                  <option value="active">Active Orders</option>
                  <option value="completed">Completed Orders</option>
                  <option value="none">No Orders</option>
                </select>
              </div>
            </div>
          </div>

          {/* Clients Table */}
          <div className="nbOfClients w-full flex gap-3 mb-[-10px]">
            <p className='font-bold'>Total number of clients: </p>
            <p className='font-bold'>{nbOfClients}</p>
          </div>
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Orders</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Spent</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Order</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredClients.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-4 text-center text-sm text-gray-500">
                        No clients found. Try adjusting your search or filter.
                      </td>
                    </tr>
                  ) : (
                    filteredClients.map((client) => (
                      <tr key={client.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                              <span className="text-blue-600 font-medium">{client.name.charAt(0)}</span>
                            </div>
                            <div className="flex flex-col  items-start ml-4">
                              <div className="text-sm font-medium text-gray-900">{client.name}</div>
                              <div className="text-sm text-gray-500">{client.email}</div>
                              <div className="text-sm text-gray-500">{client.phone}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{client.location}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{client.totalOrders}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          ${typeof client.totalSpent === 'number' ? client.totalSpent.toFixed(2) : client.totalSpent}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{client.lastOrder}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button 
                            onClick={() => handleShowInvoice(client)}
                            className="text-blue-600 hover:text-blue-900 mr-3"
                          >
                            Invoice
                          </button>
                          <button 
                            onClick={() => handleShowDetails(client)}
                            className="text-blue-600 hover:text-gray-900 mr-3"
                          >
                            Details
                          </button>
                          <button 
                            onClick={() => handleDeleteClient(client.id)}
                            className="text-blue-600 hover:text-gray-900">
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
      
      {/* Invoice Modal */}
      {showInvoiceModal && selectedClient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-800">Invoice for {selectedClient.name}</h2>
                <button 
                  onClick={() => setShowInvoiceModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="p-6">
              {/* Invoice Content */}
              <div className="mb-6">
                <div className="text-2xl font-bold text-blue-600 mb-1">ATWATER FISH</div>
                <div className="text-sm text-gray-500">123 Ocean Drive, Seaside, CA 90210</div>
                <div className="text-sm text-gray-500">contact@fishmarket.com | (555) 123-4567</div>
              </div>
              
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Bill To:</h3>
                  <div className="text-sm font-medium">{selectedClient.name}</div>
                  <div className="text-sm text-gray-500">{selectedClient.email}</div>
                  <div className="text-sm text-gray-500">{selectedClient.phone}</div>
                  <div className="text-sm text-gray-500">{selectedClient.location}</div>
                </div>
                <div className="text-right">
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Invoice Details:</h3>
                  <div className="text-sm"><span className="font-medium">Invoice Number:</span> INV-{selectedClient.id}-{Math.floor(Math.random() * 1000)}</div>
                  <div className="text-sm"><span className="font-medium">Date:</span> {new Date().toISOString().split('T')[0]}</div>
                  <div className="text-sm"><span className="font-medium">Due Date:</span> {new Date(new Date().setDate(new Date().getDate() + 30)).toISOString().split('T')[0]}</div>
                </div>
              </div>
              
              <table className="min-w-full divide-y divide-gray-200 mb-6">
                <thead>
                  <tr>
                    <th className="px-4 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
                    <th className="px-4 py-3 bg-gray-50 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                    <th className="px-4 py-3 bg-gray-50 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                    <th className="px-4 py-3 bg-gray-50 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  <tr>
                    <td className="px-4 py-3 text-sm text-gray-800">Fresh Salmon</td>
                    <td className="px-4 py-3 text-sm text-gray-800 text-right">2 kg</td>
                    <td className="px-4 py-3 text-sm text-gray-800 text-right">$15.00/kg</td>
                    <td className="px-4 py-3 text-sm text-gray-800 text-right">$30.00</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-sm text-gray-800">Tuna Steak</td>
                    <td className="px-4 py-3 text-sm text-gray-800 text-right">1.5 kg</td>
                    <td className="px-4 py-3 text-sm text-gray-800 text-right">$20.00/kg</td>
                    <td className="px-4 py-3 text-sm text-gray-800 text-right">$30.00</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-sm text-gray-800">Shrimp (Large)</td>
                    <td className="px-4 py-3 text-sm text-gray-800 text-right">1 kg</td>
                    <td className="px-4 py-3 text-sm text-gray-800 text-right">$25.00/kg</td>
                    <td className="px-4 py-3 text-sm text-gray-800 text-right">$25.00</td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan="2" className="px-4 py-3"></td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-700 text-right">Subtotal</td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-700 text-right">$85.00</td>
                  </tr>
                  <tr>
                    <td colSpan="2" className="px-4 py-3"></td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-700 text-right">Tax (8%)</td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-700 text-right">$6.80</td>
                  </tr>
                  <tr>
                    <td colSpan="2" className="px-4 py-3"></td>
                    <td className="px-4 py-3 text-sm font-bold text-gray-900 text-right">Total</td>
                    <td className="px-4 py-3 text-sm font-bold text-gray-900 text-right">$91.80</td>
                  </tr>
                </tfoot>
              </table>
              
              <div className="border-t border-gray-200 pt-4 mb-6">
                <h3 className="text-sm font-medium text-gray-700 mb-2">Payment Information</h3>
                <p className="text-sm text-gray-600">Please make payment within 30 days to the following account:</p>
                <p className="text-sm text-gray-600">Bank: Ocean Bank</p>
                <p className="text-sm text-gray-600">Account: 1234567890</p>
                <p className="text-sm text-gray-600">Routing: 987654321</p>
              </div>
              
              <div className="flex justify-end space-x-4">
                <button 
                  onClick={handlePrint}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded-lg flex items-center"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                  Print
                </button>
                <button 
                  onClick={handleDownloadPDF}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Download PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Client Modal */}
      {showAddClientModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto m-4">
            <div className="p-4 md:p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-lg md:text-xl font-semibold text-gray-800">Add New Client</h2>
                <button 
                  onClick={handleCloseAddClient}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <div className="p-4 md:p-6 space-y-3 md:space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                <div>
                  <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1">Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={newClient.name}
                    onChange={handleInputChange}
                    className="w-full px-2 md:px-3 py-1.5 md:py-2 text-sm border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter client name"
                  />
                </div>
                <div>
                  <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1">Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={newClient.email}
                    onChange={handleInputChange}
                    className="w-full px-2 md:px-3 py-1.5 md:py-2 text-sm border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter email address"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                <div>
                  <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1">Phone *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={newClient.phone}
                    onChange={handleInputChange}
                    className="w-full px-2 md:px-3 py-1.5 md:py-2 text-sm border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter phone number"
                  />
                </div>
                <div>
                  <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1">Location</label>
                  <input
                    type="text"
                    name="location"
                    value={newClient.location}
                    onChange={handleInputChange}
                    className="w-full px-2 md:px-3 py-1.5 md:py-2 text-sm border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter location"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1">Address</label>
                <textarea
                  name="address"
                  value={newClient.address}
                  onChange={handleInputChange}
                  rows="2"
                  className="w-full px-2 md:px-3 py-1.5 md:py-2 text-sm border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter full address"
                ></textarea>
              </div>
              
              <div>
                <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  name="notes"
                  value={newClient.notes}
                  onChange={handleInputChange}
                  rows="3"
                  className="w-full px-2 md:px-3 py-1.5 md:py-2 text-sm border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter any additional notes"
                ></textarea>
              </div>
            </div>
            
            <div className="border-t px-4 md:px-6 py-3 md:py-4 flex justify-end space-x-2 md:space-x-3">
              <button 
                onClick={handleCloseAddClient}
                className="px-3 md:px-4 py-1.5 md:py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 text-xs md:text-sm font-medium"
              >
                Cancel
              </button>
              <button 
                onClick={handleAddClient}
                className="px-3 md:px-4 py-1.5 md:py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-xs md:text-sm font-medium"
              >
                Add Client
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Client Details Modal */}
      {showDetailsModal && selectedClient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto m-4">
            <div className="p-4 md:p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-lg md:text-xl font-semibold text-gray-800">Client Details</h2>
                <button 
                  onClick={handleCloseDetails}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <div className="p-4 md:p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <p className="text-sm text-gray-900">{selectedClient.name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <p className="text-sm text-gray-900">{selectedClient.email}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <p className="text-sm text-gray-900">{selectedClient.phone}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                  <p className="text-sm text-gray-900">{selectedClient.location}</p>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <p className="text-sm text-gray-900">{selectedClient.address || 'No address provided'}</p>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Total Orders</label>
                  <p className="text-sm text-gray-900">{selectedClient.totalOrders}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Total Spent</label>
                  <p className="text-sm text-gray-900">${typeof selectedClient.totalSpent === 'number' ? selectedClient.totalSpent.toFixed(2) : selectedClient.totalSpent}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Last Order</label>
                  <p className="text-sm text-gray-900">{selectedClient.lastOrder || 'No orders yet'}</p>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <p className="text-sm text-gray-900">{selectedClient.notes || 'No notes available'}</p>
              </div>
            </div>
            
            <div className="border-t px-4 md:px-6 py-3 md:py-4 flex justify-end">
              <button 
                onClick={handleCloseDetails}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-md text-sm font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Clients;