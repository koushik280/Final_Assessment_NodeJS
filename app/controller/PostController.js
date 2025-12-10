const Post = require('../model/Post');
const Category = require('../model/Category');

class PostController {

  //Create a new post
  async createPost(req, res) {
    try {
      const { title, content, category, tags } = req.body;
      const author = req.userId; // from auth middleware
      // console.log(author);
      

      if (!title || !content || !category) {
        return res.status(400).json({ message: "Title, content and category are required" });
      }

      const categoryExists = await Category.findById(category);
      if (!categoryExists) return res.status(404).json({ message: "Category not found" });

      const post = new Post({
        title,
        content,
        category,
        tags,
        author
      });

      await post.save();
      res.status(201).json({ message: "Post created successfully", post });

    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error", error: error.message });
    }
  }

  // Edit a post (author only)
  async editPost(req, res) {
    try {
      const { id } = req.params;
      const { title, content, category, tags } = req.body;
      const author = req.userId;

      const updated = await Post.findOneAndUpdate(
        { _id: id, author },
        { title, content, category, tags },
        { new: true }
      );

      if (!updated) return res.status(404).json({ message: "Post not found or not authorized" });

      res.status(200).json({ message: "Post updated", post: updated });

    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  }

  // 🗑️ Delete a post (author only)
  async deletePost(req, res) {
    try {
      const { id } = req.params;
      const author = req.userId;

      const deleted = await Post.findOneAndDelete({ _id: id, author });
      if (!deleted) return res.status(404).json({ message: "Post not found or not authorized" });

      res.status(200).json({ message: "Post deleted" });

    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  }

  // 📋 List posts sorted by likes (aggregation)
  async listPostsByLikes(req, res) {
    try {
      const posts = await Post.aggregate([
        {
          $lookup: {
            from: "categories",
            localField: "category",
            foreignField: "_id",
            as: "categoryInfo"
          }
        },
        { $unwind: "$categoryInfo" },
        {
          $project: {
            title: 1,
            content: 1,
            tags: 1,
            likes: 1,
            category: "$categoryInfo.name",
            author: 1,
            createdAt: 1
          }
        },
        { $sort: { likes: -1 } }
      ]);

      res.status(200).json({ message: "Posts sorted by likes", data: posts });

    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  }


  // 🔼 Like a post
async likePost(req, res) {
  try {
    const { id } = req.params; // post id

    // Increment likes by 1
    const updatedPost = await Post.findByIdAndUpdate(
      id,
      { $inc: { likes: 1 } },
      { new: true }
    );

    if (!updatedPost) return res.status(404).json({ message: "Post not found" });

    res.status(200).json({
      message: "Post liked successfully",
      post: {
        _id: updatedPost._id,
        title: updatedPost.title,
        likes: updatedPost.likes
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
}



}

module.exports = new PostController();
