const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/authMiddleware');
const {
  createBook,
  getAllBooks,
  getBookById,
  updateBook,
  delBook
} = require('../controllers/bookController');

router.get('/', getAllBooks);
router.get('/:id', getBookById);

router.post('/', requireAuth, createBook);
router.put('/:id', requireAuth, updateBook);
router.delete('/:id', requireAuth, delBook);

module.exports = router;
