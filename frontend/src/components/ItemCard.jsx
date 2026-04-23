import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const ItemCard = ({ item, onEdit, onDelete }) => {
  const { user } = useContext(AuthContext);
  
  // Check if current user is the owner of this item
  const isOwner = user && item.user && (item.user._id === user._id || item.user === user._id);
  
  const formattedDate = new Date(item.date).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric'
  });

  return (
    <div className="card item-card">
      <div className="item-header">
        <div>
          <h3 className="item-title">{item.itemName}</h3>
          <span className="item-date">{formattedDate}</span>
        </div>
        <span className={`badge ${item.type === 'Lost' ? 'badge-lost' : 'badge-found'}`}>
          {item.type}
        </span>
      </div>
      
      <div className="item-body">
        <p className="item-desc">{item.description}</p>
        
        <div className="item-meta">
          <div className="meta-row">
            <span className="meta-icon">📍</span>
            <span>{item.location}</span>
          </div>
          <div className="meta-row">
            <span className="meta-icon">📞</span>
            <span>{item.contactInfo}</span>
          </div>
          <div className="meta-row">
            <span className="meta-icon">👤</span>
            <span>Reported by: {item.user?.name || 'Unknown User'}</span>
          </div>
        </div>
      </div>
      
      {isOwner && (
        <div className="item-footer">
          <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => onEdit(item)}>
            Edit
          </button>
          <button className="btn btn-danger" style={{ flex: 1 }} onClick={() => onDelete(item._id)}>
            Delete
          </button>
        </div>
      )}
    </div>
  );
};

export default ItemCard;
