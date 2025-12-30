
const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  imagetext: {
    type: String,
    required: true,
  },
  image:{
    type: String,
  },
  userid: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  likes: {
    type: Array,
    default: 0
  },
  deleted:{
    type: Boolean,
    default: false,
  }
});

module.exports= mongoose.model('Posts', postSchema)
