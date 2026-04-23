import { useState } from 'react';

const ItemForm = ({ initialData, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState(
    initialData || {
      itemName: '',
      description: '',
      type: 'Lost',
      location: '',
      contactInfo: ''
    }
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">Item Name</label>
        <input 
          type="text" 
          className="form-control" 
          name="itemName"
          value={formData.itemName}
          onChange={handleChange}
          required
          placeholder="e.g. Blue Backpack"
        />
      </div>
      
      <div className="form-group">
        <label className="form-label">Type</label>
        <select 
          className="form-control" 
          name="type"
          value={formData.type}
          onChange={handleChange}
        >
          <option value="Lost">Lost</option>
          <option value="Found">Found</option>
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Location</label>
        <input 
          type="text" 
          className="form-control" 
          name="location"
          value={formData.location}
          onChange={handleChange}
          required
          placeholder="e.g. Library 2nd Floor"
        />
      </div>

      <div className="form-group">
        <label className="form-label">Description</label>
        <textarea 
          className="form-control" 
          name="description"
          value={formData.description}
          onChange={handleChange}
          required
          rows="3"
          placeholder="Provide specific details..."
        ></textarea>
      </div>

      <div className="form-group">
        <label className="form-label">Contact Info</label>
        <input 
          type="text" 
          className="form-control" 
          name="contactInfo"
          value={formData.contactInfo}
          onChange={handleChange}
          required
          placeholder="Phone or email"
        />
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
        <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
          {initialData ? 'Update Item' : 'Add Item'}
        </button>
        <button type="button" className="btn btn-outline" onClick={onCancel} style={{ flex: 1 }}>
          Cancel
        </button>
      </div>
    </form>
  );
};

export default ItemForm;
