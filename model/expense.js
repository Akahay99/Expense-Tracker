const mongoose = require('mongoose');
const expenseSchema = new mongoose.Schema({
  item: {
    type: String,
    required: true
  },

  amount: {
    type: Number,
    required: true
  },

  category: String,

  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }
});
module.exports = mongoose.model("Expense", expenseSchema);