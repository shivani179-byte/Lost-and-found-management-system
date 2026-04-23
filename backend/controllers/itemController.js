const Item = require('../models/Item');

// Add item
const addItem = async (req, res) => {
  try {
    const { itemName, description, type, location, date, contactInfo } = req.body;
    
    const item = await Item.create({
      itemName,
      description,
      type,
      location,
      date,
      contactInfo,
      user: req.user.id
    });
    
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// View all items
const getItems = async (req, res) => {
  try {
    const items = await Item.find().populate('user', 'name email');
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// View item by ID
const getItemById = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate('user', 'name email');
    if (item) {
      res.json(item);
    } else {
      res.status(404).json({ message: 'Item not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// Update item
const updateItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    
    // Ensure only the user who created it can update
    if (item.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized to update this item' });
    }
    
    const updatedItem = await Item.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    res.json(updatedItem);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// Delete item
const deleteItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    
    // Ensure only the user who created it can delete
    if (item.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized to delete this item' });
    }
    
    await item.deleteOne();
    res.json({ message: 'Item removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// Search items
const searchItems = async (req, res) => {
  try {
    const keyword = req.query.name ? {
      $or: [
        { itemName: { $regex: req.query.name, $options: 'i' } },
        { type: { $regex: req.query.name, $options: 'i' } }
      ]
    } : {};
    
    const items = await Item.find({ ...keyword }).populate('user', 'name email');
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

module.exports = { addItem, getItems, getItemById, updateItem, deleteItem, searchItems };
