const express = require('express');
const router = express.Router();
const Item = require('../models/Item');
const { protect } = require('../middleware/auth');

// GET /api/items/search?name=xyz -> Search (Must be defined before /:id)
router.get('/search', async (req, res) => {
  try {
    const { name } = req.query;
    if (!name) {
      return res.status(400).json({ message: 'Search query is required' });
    }
    const items = await Item.find({
      itemName: { $regex: name, $options: 'i' }
    }).populate('createdBy', 'name email');
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'Server error during search' });
  }
});

// POST /api/items -> Add item (protected)
router.post('/', protect, async (req, res) => {
  try {
    const { itemName, description, type, location, date, contactInfo } = req.body;
    
    const item = new Item({
      itemName,
      description,
      type,
      location,
      date,
      contactInfo,
      createdBy: req.user.id
    });

    const createdItem = await item.save();
    res.status(201).json(createdItem);
  } catch (error) {
    res.status(500).json({ message: 'Error adding item', error: error.message });
  }
});

// GET /api/items -> View all items
router.get('/', async (req, res) => {
  try {
    const items = await Item.find({}).populate('createdBy', 'name email').sort({ createdAt: -1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching items' });
  }
});

// GET /api/items/:id -> View item by ID
router.get('/:id', async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate('createdBy', 'name email');
    if (item) {
      res.json(item);
    } else {
      res.status(404).json({ message: 'Item not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Error fetching item' });
  }
});

// PUT /api/items/:id -> Update item (protected)
router.put('/:id', protect, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (item) {
      // Ensure only the user who created it can update
      if (item.createdBy.toString() !== req.user.id) {
        return res.status(401).json({ message: 'User not authorized to update this item' });
      }

      item.itemName = req.body.itemName || item.itemName;
      item.description = req.body.description || item.description;
      item.type = req.body.type || item.type;
      item.location = req.body.location || item.location;
      item.date = req.body.date || item.date;
      item.contactInfo = req.body.contactInfo || item.contactInfo;

      const updatedItem = await item.save();
      res.json(updatedItem);
    } else {
      res.status(404).json({ message: 'Item not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Error updating item' });
  }
});

// DELETE /api/items/:id -> Delete item (protected)
router.delete('/:id', protect, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (item) {
      // Ensure only the user who created it can delete
      if (item.createdBy.toString() !== req.user.id) {
        return res.status(401).json({ message: 'User not authorized to delete this item' });
      }

      await item.deleteOne();
      res.json({ message: 'Item removed' });
    } else {
      res.status(404).json({ message: 'Item not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Error deleting item' });
  }
});

module.exports = router;
