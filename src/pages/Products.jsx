import React, { useState, useEffect } from 'react';
import { getProducts, addProduct, updateProduct, deleteProduct, initializeDataStore } from '../services/dataService';

function Products() {
  // State for products and filters
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [showProductModal, setShowProductModal] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Load products from local storage on component mount
  useEffect(() => {
    const loadProducts = async () => {
      setIsLoading(true);
      try {
        // Initialize data store if needed
        await initializeDataStore();
        
        // Get products from local storage
        const productsData = await getProducts();
        setProducts(productsData);
      } catch (error) {
        console.error('Error loading products:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadProducts();
  }, []);

  // Filter products based on search term and category
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === '' || product.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Get unique categories for filter dropdown
  const categories = [...new Set(products.map(product => product.category))];

  // Handle opening product modal for viewing or editing
  const handleOpenProductModal = (product, editing = false) => {
    setCurrentProduct(product);
    setIsEditing(editing);
    setShowProductModal(true);
  };

  // Handle creating a new product
  const handleNewProduct = () => {
    // Find the highest product ID number and increment by 1
    const getNextId = () => {
      if (products.length === 0) return 'PRD-001';
      
      const ids = products.map(product => {
        const match = product.id.match(/PRD-(\d+)/);
        return match ? parseInt(match[1], 10) : 0;
      });
      
      const maxId = Math.max(...ids);
      return `PRD-${String(maxId + 1).padStart(3, '0')}`;
    };
    
    setCurrentProduct({
      id: getNextId(),
      name: '',
      category: '',
      price: 0,
      stock: 0,
      unit: 'kg',
      image: '',
      description: '',
      featured: false,
      discount: 0,
      tags: []
    });
    setIsEditing(true);
    setShowProductModal(true);
  };

  // Handle adding a new product or updating an existing one
  const handleSaveProduct = async () => {
    if (!currentProduct.name || !currentProduct.category) {
      alert('Product name and category are required!');
      return;
    }

    try {
      if (currentProduct.id.includes('new') || !products.some(p => p.id === currentProduct.id)) {
        // Add new product
        await addProduct(currentProduct);
      } else {
        // Update existing product
        await updateProduct(currentProduct);
      }
      
      // Reload products
      const updatedProducts = await getProducts();
      setProducts(updatedProducts);
      
      // Close modal
      setShowProductModal(false);
    } catch (error) {
      console.error('Error saving product:', error);
      alert('Failed to save product. Please try again.');
    }
  };

  // Handle deleting a product
  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteProduct(productId);
        
        // Reload products
        const updatedProducts = await getProducts();
        setProducts(updatedProducts);
        
        // Close modal if open
        setShowProductModal(false);
      } catch (error) {
        console.error('Error deleting product:', error);
        alert('Failed to delete product. Please try again.');
      }
    }
  };

  // Handle input changes for product form
  const handleInputChange = (field, value) => {
    setCurrentProduct({
      ...currentProduct,
      [field]: value
    });
  };

  // Handle adding a tag to a product
  const handleAddTag = (tag) => {
    if (!tag.trim()) return;
    
    if (!currentProduct.tags.includes(tag.trim())) {
      setCurrentProduct({
        ...currentProduct,
        tags: [...currentProduct.tags, tag.trim()]
      });
    }
  };

  // Handle removing a tag from a product
  const handleRemoveTag = (tagToRemove) => {
    setCurrentProduct({
      ...currentProduct,
      tags: currentProduct.tags.filter(tag => tag !== tagToRemove)
    });
  };

  // Calculate the sale price if there's a discount
  const calculateSalePrice = (price, discount) => {
    if (!discount) return null;
    return (price * (100 - discount) / 100).toFixed(2);
  };

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0">
        <h1 className="text-xl md:text-2xl font-semibold text-gray-800">Products</h1>
        <button 
          onClick={handleNewProduct}
          className="bg-blue-600 hover:bg-blue-700 text-white px-3 md:px-4 py-2 rounded-lg flex items-center text-sm md:text-base w-full sm:w-auto justify-center"
        >
          <svg className="w-4 h-4 md:w-5 md:h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Add New Product
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4 md:p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
          <div>
            <label htmlFor="search" className="block text-xs md:text-sm font-medium text-gray-700 mb-1">Search Products</label>
            <input
              type="text"
              id="search"
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
              placeholder="Search by name or description"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="category" className="block text-xs md:text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              id="category"
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="sort" className="block text-xs md:text-sm font-medium text-gray-700 mb-1">Sort By</label>
            <select
              id="sort"
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
            >
              <option value="name_asc">Name (A-Z)</option>
              <option value="name_desc">Name (Z-A)</option>
              <option value="price_asc">Price (Low to High)</option>
              <option value="price_desc">Price (High to Low)</option>
              <option value="stock_asc">Stock (Low to High)</option>
              <option value="stock_desc">Stock (High to Low)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-1">
            {products.length === 0 ? "No products found" : "No products match your filters"}
          </h3>
          <p className="text-gray-500 mb-4">
            {products.length === 0 
              ? "Start by adding your first product to the inventory."
              : "Try adjusting your search or filter criteria."}
          </p>
          {products.length === 0 && (
            <button 
              onClick={handleNewProduct}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <svg className="-ml-1 mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add New Product
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
          {filteredProducts.map(product => {
            const salePrice = calculateSalePrice(product.price, product.discount);
            
            return (
              <div key={product.id} className="bg-white rounded-lg shadow overflow-hidden flex flex-col">
                <div className="relative h-40 md:h-48 bg-gray-200">
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
                    }}
                  />
                  {product.featured && (
                    <span className="absolute top-2 left-2 bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded">
                      Featured
                    </span>
                  )}
                  {product.discount > 0 && (
                    <span className="absolute top-2 right-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">
                      {product.discount}% OFF
                    </span>
                  )}
                </div>
                
                <div className="p-3 md:p-4 flex-grow">
                  <h3 className="text-base md:text-lg font-semibold text-gray-800 mb-1">{product.name}</h3>
                  <div className="flex items-center mb-2">
                    <span className="text-gray-600 text-xs md:text-sm">{product.category}</span>
                    <span className="mx-2 text-gray-400">•</span>
                    <span className="text-gray-600 text-xs md:text-sm">Stock: {product.stock} {product.unit}</span>
                  </div>
                  
                  <div className="mb-2 md:mb-3">
                    {salePrice ? (
                      <div className="flex items-center">
                        <span className="text-base md:text-lg font-bold text-red-600">${salePrice}</span>
                        <span className="ml-2 text-xs md:text-sm text-gray-500 line-through">${product.price.toFixed(2)}</span>
                      </div>
                    ) : (
                      <span className="text-base md:text-lg font-bold text-gray-800">${product.price.toFixed(2)}</span>
                    )}
                    <span className="text-xs md:text-sm text-gray-600 ml-1">/ {product.unit}</span>
                  </div>
                  
                  <p className="text-xs md:text-sm text-gray-600 mb-2 md:mb-3 line-clamp-2">{product.description}</p>
                  
                  <div className="flex flex-wrap gap-1 mb-2 md:mb-3">
                    {product.tags.map((tag, index) => (
                      <span key={index} className="bg-gray-100 text-gray-800 text-xs px-2 py-0.5 rounded">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div className="px-3 md:px-4 pb-3 md:pb-4 mt-auto">
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => handleOpenProductModal(product)}
                      className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 py-1.5 md:py-2 rounded-lg text-xs md:text-sm font-medium"
                    >
                      View Details
                    </button>
                    <button 
                      onClick={() => handleOpenProductModal(product, true)}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-1.5 md:py-2 rounded-lg text-xs md:text-sm font-medium"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Product Modal */}
      {showProductModal && currentProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-4 md:p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-lg md:text-xl font-semibold text-gray-800">
                  {isEditing ? (currentProduct.id.includes('new') ? 'Add New Product' : 'Edit Product') : 'Product Details'}
                </h2>
                <button 
                  onClick={() => setShowProductModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {isEditing ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                  <div>
                    <div className="mb-3 md:mb-4">
                      <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1">Product ID</label>
                      <input 
                        type="text" 
                        className="w-full rounded-lg border-gray-300 bg-gray-100 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm" 
                        value={currentProduct.id} 
                        disabled 
                      />
                    </div>
                    
                    <div className="mb-3 md:mb-4">
                      <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1">Product Name</label>
                      <input 
                        type="text" 
                        className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm" 
                        value={currentProduct.name} 
                        placeholder="Enter product name"
                        onChange={(e) => handleInputChange('name', e.target.value)}
                      />
                    </div>
                    
                    <div className="mb-3 md:mb-4">
                      <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1">Category</label>
                      <select 
                        className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
                        value={currentProduct.category}
                        onChange={(e) => handleInputChange('category', e.target.value)}
                      >
                        <option value="">Select Category</option>
                        {categories.map(category => (
                          <option key={category} value={category}>{category}</option>
                        ))}
                        <option value="new">+ Add New Category</option>
                      </select>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3 md:gap-4 mb-3 md:mb-4">
                      <div>
                        <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1">Price</label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-2 md:pl-3 flex items-center pointer-events-none">
                            <span className="text-gray-500 text-xs md:text-sm">$</span>
                          </div>
                          <input 
                            type="number" 
                            className="w-full pl-6 md:pl-7 rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm" 
                            value={currentProduct.price} 
                            min="0" 
                            step="0.01"
                            onChange={(e) => handleInputChange('price', parseFloat(e.target.value))}
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1">Discount (%)</label>
                        <input 
                          type="number" 
                          className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm" 
                          value={currentProduct.discount} 
                          min="0" 
                          max="100"
                          onChange={(e) => handleInputChange('discount', parseInt(e.target.value))}
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3 md:gap-4 mb-3 md:mb-4">
                      <div>
                        <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1">Stock</label>
                        <input 
                          type="number" 
                          className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm" 
                          value={currentProduct.stock} 
                          min="0"
                          onChange={(e) => handleInputChange('stock', parseInt(e.target.value))}
                        />
                      </div>
                      <div>
                        <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1">Unit</label>
                        <select 
                          className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
                          value={currentProduct.unit}
                          onChange={(e) => handleInputChange('unit', e.target.value)}
                        >
                          <option value="kg">Kilogram (kg)</option>
                          <option value="piece">Piece</option>
                          <option value="lb">Pound (lb)</option>
                          <option value="g">Gram (g)</option>
                          <option value="oz">Ounce (oz)</option>
                        </select>
                      </div>
                    </div>
                    
                    <div className="mb-3 md:mb-4">
                      <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1">Featured Product</label>
                      <div className="flex items-center">
                        <input 
                          type="checkbox" 
                          className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-500 focus:ring-blue-500" 
                          checked={currentProduct.featured} 
                          onChange={(e) => handleInputChange('featured', e.target.checked)}
                        />
                        <span className="ml-2 text-xs md:text-sm text-gray-600">Display as featured product</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="mb-3 md:mb-4">
                      <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1">Image URL</label>
                      <input 
                        type="text" 
                        className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm" 
                        value={currentProduct.image} 
                        placeholder="Enter image URL"
                        onChange={(e) => handleInputChange('image', e.target.value)}
                      />
                    </div>
                    
                    <div className="mb-3 md:mb-4">
                      <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1">Description</label>
                      <textarea 
                        className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm" 
                        value={currentProduct.description} 
                        rows="4"
                        placeholder="Enter product description"
                        onChange={(e) => handleInputChange('description', e.target.value)}
                      ></textarea>
                    </div>
                    
                    <div className="mb-3 md:mb-4">
                      <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1">Tags</label>
                      <div className="flex flex-wrap gap-1 md:gap-2 mb-2">
                        {currentProduct.tags.map((tag, index) => (
                          <div key={index} className="bg-blue-100 text-blue-800 text-xs md:text-sm px-2 py-1 rounded-full flex items-center">
                            <span>{tag}</span>
                            <button 
                              className="ml-1 text-blue-600 hover:text-blue-800"
                              onClick={() => handleRemoveTag(tag)}
                            >
                              <svg className="w-3 h-3 md:w-4 md:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                        ))}
                      </div>
                      <div className="flex">
                        <input 
                          type="text" 
                          className="flex-1 rounded-l-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm" 
                          placeholder="Add a tag"
                          onKeyPress={(e) => e.key === 'Enter' && handleAddTag(e.target.value)}
                        />
                        <button 
                          className="bg-blue-600 hover:bg-blue-700 text-white px-3 md:px-4 rounded-r-lg text-xs md:text-sm"
                          onClick={(e) => handleAddTag(e.target.previousSibling.value)}
                        >
                          Add
                        </button>
                      </div>
                    </div>
                    
                    <div className="mt-4 md:mt-6">
                      <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1">Image Preview</label>
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-3 md:p-4 text-center">
                        {currentProduct.image ? (
                          <img 
                            src={currentProduct.image} 
                            alt="Product preview" 
                            className="max-h-36 md:max-h-48 mx-auto"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = 'https://via.placeholder.com/300x200?text=Invalid+Image+URL';
                            }}
                          />
                        ) : (
                          <div className="text-gray-500">
                            <svg className="w-10 h-10 md:w-12 md:h-12 mx-auto mb-1 md:mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <p className="text-xs md:text-sm">No image URL provided</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <img 
                      src={currentProduct.image} 
                      alt={currentProduct.name} 
                      className="w-full h-64 object-cover rounded-lg mb-4"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://via.placeholder.com/600x400?text=No+Image';
                      }}
                    />
                    
                    <div className="flex flex-wrap gap-1 md:gap-2 mb-3 md:mb-4">
                      {currentProduct.tags.map((tag, index) => (
                        <span key={index} className="bg-gray-100 text-gray-800 text-xs md:text-sm px-2 md:px-3 py-0.5 md:py-1 rounded-full">
                          {tag}
                        </span>
                      ))}
                    </div>
                    
                    {currentProduct.featured && (
                      <div className="mb-3 md:mb-4">
                        <span className="bg-blue-100 text-blue-800 text-xs md:text-sm px-2 md:px-3 py-0.5 md:py-1 rounded-full">
                          Featured Product
                        </span>
                      </div>
                    )}
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">{currentProduct.name}</h3>
                    <p className="text-sm text-gray-600 mb-4">{currentProduct.description}</p>
                    
                    <div className="grid grid-cols-2 gap-3 md:gap-4 mb-3 md:mb-4">
                      <div>
                        <h4 className="text-xs md:text-sm font-medium text-gray-500">Category</h4>
                        <p className="text-sm md:text-base text-gray-800">{currentProduct.category}</p>
                      </div>
                      <div>
                        <h4 className="text-xs md:text-sm font-medium text-gray-500">Product ID</h4>
                        <p className="text-sm md:text-base text-gray-800">{currentProduct.id}</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3 md:gap-4 mb-3 md:mb-4">
                      <div>
                        <h4 className="text-xs md:text-sm font-medium text-gray-500">Price</h4>
                        <div className="flex items-center">
                          {calculateSalePrice(currentProduct.price, currentProduct.discount) ? (
                            <>
                              <span className="text-lg md:text-xl font-bold text-red-600">
                                ${calculateSalePrice(currentProduct.price, currentProduct.discount)}
                              </span>
                              <span className="ml-1 md:ml-2 text-xs md:text-sm text-gray-500 line-through">
                                ${currentProduct.price.toFixed(2)}
                              </span>
                              <span className="ml-1 md:ml-2 bg-red-100 text-red-800 text-xs px-2 py-0.5 rounded">
                                {currentProduct.discount}% OFF
                              </span>
                            </>
                          ) : (
                            <span className="text-lg md:text-xl font-bold text-gray-800">
                              ${currentProduct.price.toFixed(2)}
                            </span>
                          )}
                          <span className="text-xs md:text-sm text-gray-600 ml-1">/ {currentProduct.unit}</span>
                        </div>
                      </div>
                      <div>
                        <h4 className="text-xs md:text-sm font-medium text-gray-500">Stock</h4>
                        <p className="text-sm md:text-base text-gray-800">{currentProduct.stock} {currentProduct.unit}</p>
                      </div>
                    </div>
                    
                    <div className="mt-4 md:mt-6">
                      <button 
                        onClick={() => handleOpenProductModal(currentProduct, true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-3 md:px-4 py-1.5 md:py-2 rounded-lg mr-2 md:mr-3 text-xs md:text-sm"
                      >
                        Edit Product
                      </button>
                      <button 
                        onClick={() => handleDeleteProduct(currentProduct.id)}
                        className="bg-red-600 hover:bg-red-700 text-white px-3 md:px-4 py-1.5 md:py-2 rounded-lg text-xs md:text-sm"
                      >
                        Delete Product
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            {isEditing && (
              <div className="p-4 md:p-6 border-t border-gray-200 flex justify-end space-x-2 md:space-x-4">
                <button 
                  onClick={() => setShowProductModal(false)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-3 md:px-4 py-1.5 md:py-2 rounded-lg text-xs md:text-sm"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSaveProduct}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-3 md:px-4 py-1.5 md:py-2 rounded-lg text-xs md:text-sm"
                >
                  {currentProduct.id.includes('new') ? 'Add Product' : 'Save Changes'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Products;