const express = require('express');
const Blog = require('../models/Blog');
const router = express.Router();
const { isLoggedIn } = require('../middleware');
const multer = require("multer");

// show all blogs
router.get('/blogs', isLoggedIn, async (req, res) => {
    try {
        let blogs = await Blog.find({});
        res.render('blogs/index', { blogs });
    } catch (e) {
        res.status(500).render('error', { err: e.message });
    }
});

// show form for new blog
router.get('/blog/new', isLoggedIn, (req, res) => {
    try {
        res.render('blogs/new');
    } catch (e) {
        res.status(500).render('error', { err: e.message });
    }
});

// create a new blog
router.post('/blogs', isLoggedIn, async (req, res) => {
    try {
        let { title, content, desc, img, author, tags } = req.body;

        // tags come from hidden input JSON.stringify(tags)
        if (tags) {
            try {
                tags = JSON.parse(tags);
            } catch {
                tags = [];
            }
        }

        await Blog.create({ title, content, desc, img, author, tags });

        req.flash('success', 'Blog added successfully');
        res.redirect('/blogs');
    } catch (e) {
        res.status(500).render('error', { err: e.message });
    }
});

// show a particular blog
router.get('/blogs/:id', isLoggedIn, async (req, res) => {
    try {
        let { id } = req.params;
        let foundProduct = await Blog.findById(id);
        res.render('blogs/show', { foundProduct });
    } catch (e) {
        res.status(500).render('error', { err: e.message });
    }
});

// edit form
router.get('/blogs/:id/edit', isLoggedIn, async (req, res) => {
    try {
        let { id } = req.params;
        let foundProduct = await Blog.findById(id);
        res.render('blogs/edit', { foundProduct });
    } catch (e) {
        res.status(500).render('error', { err: e.message });
    }
});

// update blog
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, "uploads/"),
    filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname)
});
const upload = multer({ storage });

// Update blog route
router.patch('/blogs/:id', isLoggedIn, upload.single('img'), async (req, res) => {
    try {
        let { id } = req.params;
        let { title, content, desc, author, category, tags } = req.body;

        // Handle tags properly
        if (typeof tags === 'string') {
            try {
                tags = JSON.parse(tags);
            } catch {
                tags = tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
            }
        }

        const updateData = { title, content, desc, author, category, tags };

        // Agar nayi image upload hui hai
        if (req.file) {
            updateData.img = "/uploads/" + req.file.filename;
        }

        const updatedBlog = await Blog.findByIdAndUpdate(id, updateData, {
            new: true,
            runValidators: true
        });

        if (!updatedBlog) {
            req.flash('error', 'Blog not found');
            return res.redirect('/blogs');
        }

        req.flash('success', 'Blog updated successfully');
        res.redirect(`/blogs/${id}`);
    } catch (e) {
        console.error(e);
        res.status(500).render('error', { err: e.message });
    }
});


// delete blog
router.delete('/blogs/:id', isLoggedIn, async (req, res) => {
    try {
        let { id } = req.params;
        await Blog.findByIdAndDelete(id);
        req.flash('success', 'Blog deleted successfully');
        res.redirect('/blogs');
    } catch (e) {
        res.status(500).render('error', { err: e.message });
    }
});

module.exports = router;
