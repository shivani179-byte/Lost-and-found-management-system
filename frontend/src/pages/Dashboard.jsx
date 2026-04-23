import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import ItemCard from '../components/ItemCard';
import ItemForm from '../components/ItemForm';

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const [items, setItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [loading, setLoading] = useState(true);

  // New states for functionality
  const [activeTab, setActiveTab] = useState('all'); // 'all' or 'myItems'
  const [filterType, setFilterType] = useState('All'); // 'All', 'Lost', 'Found'
  const [sortBy, setSortBy] = useState('newest'); // 'newest' or 'oldest'

  const fetchItems = async (query = '') => {
    setLoading(true);
    try {
      const endpoint = query ? `/items/search?name=${query}` : '/items';
      const response = await api.get(endpoint);
      setItems(response.data);
    } catch (error) {
      console.error('Failed to fetch items', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchItems(searchQuery);
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleAddItem = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const handleEditItem = (item) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleDeleteItem = async (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await api.delete(`/items/${id}`);
        setItems(items.filter(item => item._id !== id));
      } catch (error) {
        alert(error.response?.data?.message || 'Failed to delete item');
      }
    }
  };

  const handleFormSubmit = async (formData) => {
    try {
      if (editingItem) {
        // Update
        const response = await api.put(`/items/${editingItem._id}`, formData);
        // After update, populate the user field locally to keep the UI consistent
        const updatedItem = { ...response.data, user: { _id: user._id, name: user.name } };
        setItems(items.map(item => item._id === editingItem._id ? updatedItem : item));
      } else {
        // Create
        const response = await api.post('/items', formData);
        const newItem = { ...response.data, user: { _id: user._id, name: user.name } };
        setItems([newItem, ...items]);
        // Switch to 'myItems' tab so they can see what they just added if it was hidden
        setActiveTab('myItems');
      }
      setIsModalOpen(false);
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to save item');
    }
  };

  // --- Derived State (Filtering and Sorting) ---
  const filteredItems = items.filter(item => {
    // 1. Tab filter
    if (activeTab === 'myItems') {
      const itemUserId = typeof item.user === 'object' ? item.user?._id : item.user;
      if (itemUserId !== user?._id) return false;
    }
    
    // 2. Type filter
    if (filterType !== 'All' && item.type !== filterType) {
      return false;
    }
    
    return true;
  });

  const sortedItems = [...filteredItems].sort((a, b) => {
    const dateA = new Date(a.date).getTime();
    const dateB = new Date(b.date).getTime();
    return sortBy === 'newest' ? dateB - dateA : dateA - dateB;
  });

  // Calculate stats based on all fetched items
  const lostCount = items.filter(item => item.type === 'Lost').length;
  const foundCount = items.filter(item => item.type === 'Found').length;

  return (
    <>
      <nav className="navbar">
        <div className="navbar-brand">
          🔍 Lost & Found
        </div>
        <div className="navbar-nav">
          <span style={{ fontWeight: 500 }}>Hello, {user?.name}</span>
          <button className="btn btn-outline" onClick={logout}>Logout</button>
        </div>
      </nav>

      <main className="main-content">
        
        {/* --- Stats Overview --- */}
        <div className="stats-container">
          <div className="stat-card lost-stat">
            <div className="stat-icon">🎒</div>
            <div className="stat-info">
              <span className="stat-value">{lostCount}</span>
              <span className="stat-label">Lost Items Active</span>
            </div>
          </div>
          <div className="stat-card found-stat">
            <div className="stat-icon">✨</div>
            <div className="stat-info">
              <span className="stat-value">{foundCount}</span>
              <span className="stat-label">Found Items Waiting</span>
            </div>
          </div>
        </div>

        <div className="dashboard-header">
          <div className="search-bar">
            <span className="search-icon">🔍</span>
            <input 
              type="text" 
              className="search-input" 
              placeholder="Search items by name or location..." 
              value={searchQuery}
              onChange={handleSearch}
            />
          </div>
          <button className="btn btn-primary" onClick={handleAddItem}>
            + Report Item
          </button>
        </div>

        {/* --- Advanced Controls --- */}
        <div className="dashboard-controls">
          <div className="dashboard-tabs">
            <button 
              className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
              onClick={() => setActiveTab('all')}
            >
              All Items
            </button>
            <button 
              className={`tab-btn ${activeTab === 'myItems' ? 'active' : ''}`}
              onClick={() => setActiveTab('myItems')}
            >
              My Reported Items
            </button>
          </div>
          
          <div className="filter-bar">
            <div className="filter-group">
              <span className="filter-label">Category:</span>
              <select 
                className="custom-select" 
                value={filterType} 
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option value="All">All Types</option>
                <option value="Lost">Lost Only</option>
                <option value="Found">Found Only</option>
              </select>
            </div>
            <div className="filter-group">
              <span className="filter-label">Sort by:</span>
              <select 
                className="custom-select" 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>
          </div>
        </div>

        {/* --- Items List --- */}
        {loading ? (
          <div className="empty-state">Loading items...</div>
        ) : sortedItems.length > 0 ? (
          <div className="items-grid">
            {sortedItems.map(item => (
              <ItemCard 
                key={item._id} 
                item={item} 
                onEdit={handleEditItem}
                onDelete={handleDeleteItem}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">
              {activeTab === 'myItems' ? '📁' : '📦'}
            </div>
            <h3>No items found</h3>
            <p>
              {activeTab === 'myItems' 
                ? "You haven't reported any items yet."
                : "Try adjusting your search or filters."}
            </p>
          </div>
        )}
      </main>

      {/* Modal for Add/Edit Form */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">
                {editingItem ? 'Edit Item' : 'Report Item'}
              </h2>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <ItemForm 
                initialData={editingItem} 
                onSubmit={handleFormSubmit} 
                onCancel={() => setIsModalOpen(false)} 
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Dashboard;
