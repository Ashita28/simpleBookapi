const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true, 
    trim: true 
  },

  author: { 
    type: String, 
    required: true, 
    trim: true 
  },

  genre: { 
    type: String, 
    required: true, 
    trim: true 
  },

  price: { 
    type: Number, 
    required: true, 
    min: 0 
  },

  inStock: { 
    type: Boolean, 
    default: true 
  },

  createdBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  }
}, { timestamps: true });

module.exports = mongoose.model('Book', bookSchema);
