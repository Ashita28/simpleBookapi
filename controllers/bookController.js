const mongoose = require('mongoose');
const Book = require('../models/Book');

const createBook = async (req, res) => {
  try {
    const { title = '', author = '', genre = '', price } = req.body;

    if (!title.trim() || !author.trim() || !genre.trim() || price === undefined) {
      return res.status(400).json({ error: 'title, author, genre, and price are required' });
    }
    if (typeof price !== 'number' || price < 0) {
      return res.status(400).json({ error: 'price must be a non-negative number' });
    }

    const book = await Book.create({
      title: title.trim(),
      author: author.trim(),
      genre: genre.trim(),
      price,
      inStock: req.body.inStock !== undefined ? Boolean(req.body.inStock) : true,
      createdBy: req.user._id
    });

    return res.status(201).json(book);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};


const getAllBooks = async (req, res) => {
  try {
    const { q, genre, author, inStock } = req.query;
    const filter = {};

    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { author: { $regex: q, $options: 'i' } },
        { genre: { $regex: q, $options: 'i' } }
      ];
    }
    if (genre) filter.genre = genre;
    if (author) filter.author = author;
    if (inStock !== undefined) filter.inStock = inStock === 'true';

    const books = await Book.find(filter).sort({ createdAt: -1 }).lean();
    return res.json(books);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};


const getBookById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid book id' });
    }

    const book = await Book.findById(id).lean();
    if (!book) return res.status(404).json({ error: 'Book not found' });

    return res.json(book);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};


const updateBook = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid book id' });
    }

    const book = await Book.findById(id);
    if (!book) return res.status(404).json({ error: 'Book not found' });

    if (book.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Forbidden: not the owner of this book' });
    }

    const { title, author, genre, price, inStock } = req.body;
    if (title !== undefined) book.title = String(title).trim();
    if (author !== undefined) book.author = String(author).trim();
    if (genre !== undefined) book.genre = String(genre).trim();
    if (price !== undefined) {
      if (typeof price !== 'number' || price < 0) {
        return res.status(400).json({ error: 'price must be a non-negative number' });
      }
      book.price = price;
    }
    if (inStock !== undefined) book.inStock = Boolean(inStock);

    const updated = await book.save();
    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};


const delBook = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid book id' });
    }

    const book = await Book.findById(id);
    if (!book) return res.status(404).json({ error: 'Book not found' });

    if (book.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Forbidden: not the owner of this book' });
    }

    await book.deleteOne();
    return res.json({ message: 'Book deleted' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createBook,
  getAllBooks,
  getBookById,
  updateBook,
  delBook
};
