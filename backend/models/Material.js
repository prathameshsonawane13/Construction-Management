const mongoose = require('mongoose');

const materialSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: {
    type: String,
    enum: ['cement', 'steel', 'bricks', 'sand', 'gravel', 'wood', 'glass', 'tiles', 'paint', 'electrical', 'plumbing', 'other'],
    required: true
  },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  quantity: { type: Number, required: true },
  unit: { type: String, required: true, default: 'units' },
  unitPrice: { type: Number, required: true },
  totalCost: { type: Number },
  supplier: { type: String },
  deliveryDate: { type: Date },
  status: { type: String, enum: ['ordered', 'delivered', 'in-use', 'exhausted'], default: 'ordered' },
  createdAt: { type: Date, default: Date.now }
});

materialSchema.pre('save', function (next) {
  this.totalCost = this.quantity * this.unitPrice;
  next();
});

module.exports = mongoose.model('Material', materialSchema);
