const express = require('express');
const router = express.Router();
const { addItem, getItems, getItemById, updateItem, deleteItem, searchItems } = require('../controllers/itemController');
const { protect } = require('../middleware/authMiddleware');

// Note: Ensure /search is defined before /:id so it doesn't get treated as an ID
router.get('/search', searchItems);
router.route('/')
  .get(getItems)
  .post(protect, addItem);

router.route('/:id')
  .get(getItemById)
  .put(protect, updateItem)
  .delete(protect, deleteItem);

module.exports = router;
