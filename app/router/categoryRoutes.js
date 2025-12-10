const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware'); // your auth middleware
const CategoryController = require('../controller/CategoryController');

// ➕ Add a new category (auth required)
router.post('/add-category', authMiddleware, CategoryController.addCategory);

// 📋 List categories with total posts and posts for each category
router.get('/list-category', CategoryController.listCategoriesWithPosts);

// ✏️ Edit a category (auth required)
router.put('/edit/:id', authMiddleware, CategoryController.editCategory);

// 🗑️ Delete a category (auth required)
router.delete('/delete/:id', authMiddleware, CategoryController.deleteCategory);

module.exports = router;
