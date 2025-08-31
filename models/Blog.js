const mongoose = require('mongoose');

const BlogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    content: {
      type: String,
      required: true
    },
    desc: {
      type: String,
      trim: true,
      maxlength: 300 // short preview text for blog cards
    },
    img: {
      type: String, // image URL or file path
      default: "https://via.placeholder.com/800x400?text=Blog+Image"
    },
    author: {
      type: String,
      default: "Anonymous"
    },
    tags: [
      {
        type: String,
        trim: true
      }
    ]
  },
  { timestamps: true } // adds createdAt & updatedAt automatically
);

let Blog = mongoose.model('Blog', BlogSchema);
module.exports = Blog;
