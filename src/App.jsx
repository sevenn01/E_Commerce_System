import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { useState } from 'react'
import './App.css'

// Components
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Clients from './pages/Clients'
import Orders from './pages/Orders'
import Products from './pages/Products'

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  return (
    <Router>
      <div className="w-[100%] flex justify-between min-h-screen bg-gray-50">
        {/* Sidebar */}
        <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
        
        {/* Main Content */} 
        <div className="w-[80%] mx-auto flex-1 overflow-x-hidden">
          {/* Top Navigation Bar */}
          <nav className="bg-white shadow-sm border-b border-gray-100 h-16 flex items-center max-[1024px]:justify-between justify-end px-4">
            <span className="text-lg px-2 bg-gradient-to-r from-blue-500 to-blue-800 to-80% bg-clip-text text-transparent font-bold">ATWATER FISH</span>
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="text-gray-500 hover:text-gray-600 lg:hidden"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </nav>

          {/* Page Content */}
          <main className=" mx-auto p-3 bg-gray-100 min-h-[calc(100vh-16px)]">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/clients" element={<Clients />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/products" element={<Products />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  )
}

export default App
