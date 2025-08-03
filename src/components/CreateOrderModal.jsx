function CreateOrderModal({ isOpen, onClose, newOrder, setNewOrder, onSave, handleAddItem, handleRemoveItem, handleItemChange }) {
  if (!isOpen) return null;

  const total = newOrder.items.reduce((sum, item) => sum + (item.quantity * item.price), 0).toFixed(2);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-2xl overflow-y-auto max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b p-4">
          <h2 className="text-xl font-semibold">Create New Order</h2>
          <button onClick={onClose} className="text-gray-600 hover:text-gray-800">
            <svg className="w-6 h-6" stroke="currentColor" fill="none" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <div className="p-4 space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <input name="customer" value={newOrder.customer} onChange={e => setNewOrder(prev => ({ ...prev, customer: e.target.value }))} placeholder="Customer Name" className="border p-2 rounded w-full" />
            <input name="email" type="email" value={newOrder.email} onChange={e => setNewOrder(prev => ({ ...prev, email: e.target.value }))} placeholder="Email" className="border p-2 rounded w-full" />
            <input name="phone" value={newOrder.phone} onChange={e => setNewOrder(prev => ({ ...prev, phone: e.target.value }))} placeholder="Phone" className="border p-2 rounded w-full" />
            <input name="address" value={newOrder.address} onChange={e => setNewOrder(prev => ({ ...prev, address: e.target.value }))} placeholder="Address" className="border p-2 rounded w-full" />
          </div>

          <h3 className="font-semibold">Items</h3>
          {newOrder.items.map((item, idx) => (
            <div key={idx} className="grid gap-2 grid-cols-6 items-end">
              <input
                name="name"
                placeholder="Item"
                value={item.name}
                onChange={e => handleItemChange(idx, "name", e.target.value)}
                className="col-span-2 border p-2 rounded"
              />
              <input
                name="quantity"
                type="number"
                placeholder="Qty"
                value={item.quantity}
                onChange={e => handleItemChange(idx, "quantity", e.target.value)}
                className="col-span-1 border p-2 rounded"
              />
              <input
                name="price"
                type="number"
                placeholder="Price"
                value={item.price}
                onChange={e => handleItemChange(idx, "price", e.target.value)}
                className="col-span-1 border p-2 rounded"
              />
              <div className="col-span-1 text-right">${item.total || "0.00"}</div>
              <button onClick={() => handleRemoveItem(idx)} className="col-span-1 text-red-500 hover:underline">Remove</button>
            </div>
          ))}
          <button onClick={handleAddItem} className="text-blue-600 hover:underline">+ Add Item</button>

          <div className="text-right font-bold">Total: ${total}</div>

          <button onClick={onSave} className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg">Save Order</button>
        </div>
      </div>
    </div>
  );
}

export default CreateOrderModal;
