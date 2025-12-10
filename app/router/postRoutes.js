const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware'); // auth check
const PostController = require('../controller/PostController');

// ➕ Create a new post
router.post('/create-post', authMiddleware, PostController.createPost);

// ✏️ Edit a post
router.put('/edit/:id', authMiddleware, PostController.editPost);

// 🗑️ Delete a post
router.delete('/delete/:id', authMiddleware, PostController.deletePost);

// 📋 List posts sorted by likes
router.get('/list/likes-post', PostController.listPostsByLikes);

router.put('/like/:id', authMiddleware, PostController.likePost);

module.exports = router;
