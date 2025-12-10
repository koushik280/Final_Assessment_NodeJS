const Category = require('../model/Category');
const Post = require('../model/Post');

class CategoryController {

  //Add a new category
  async addCategory(req, res) {
    try {
      const { name, description } = req.body;

      if (!name) return res.status(400).json({ message: "Category name is required" });

      const existing = await Category.findOne({ name });
      if (existing) return res.status(400).json({ message: "Category already exists" });

      const category = new Category({ name, description });
      await category.save();

      res.status(201).json({ message: "Category created successfully", category });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error", error: error.message });
    }
  }

  // 📋 List categories with total posts & posts in each category
  async listCategoriesWithPosts(req, res) {
    try {
      const categories = await Category.aggregate([
        {
          $lookup: {
            from: "posts",          // Join with posts collection
            localField: "_id",      // Category _id
            foreignField: "category", // Post.category
            as: "posts"
          }
        },
        {
          $addFields: {
            totalPosts: { $size: "$posts" } // Count posts per category
          }
        },
        {
          $project: {
            name: 1,
            description: 1,
            totalPosts: 1,
            posts: {
              _id: 1,
              title: 1,
              tags: 1,
              likes: 1
            }
          }
        }
      ]);

      res.status(200).json({
        message: "Categories with posts fetched successfully",
        data: categories
      });

    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  }

  // ✏️ Optional: Edit a category
  async editCategory(req, res) {
    try {

      // console.log("Editing category with ID:");
      const { id } = req.params;
      // console.log(req.params.id);
      
      const { name, description } = req.body;

      const updated = await Category.findByIdAndUpdate(
        id,
        { name, description },
        { new: true }
      );

      if (!updated) return res.status(404).json({ message: "Category not found" });

      res.status(200).json({ message: "Category updated successfully", category: updated });

    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  }

  // 🗑️ Optional: Delete a category
  async deleteCategory(req, res) {
    try {
      const { id } = req.params;

      const deleted = await Category.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ message: "Category not found" });

      res.status(200).json({ message: "Category deleted successfully" });

    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  }
}

module.exports = new CategoryController();
