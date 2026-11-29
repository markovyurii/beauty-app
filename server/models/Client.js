const mongoose = require('mongoose');
const ClientSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Імʼя клієнта обовʼязкове'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Номер телефону обовʼязковий'],
      trim: true,
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
    masterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },

  {
    timestamps: true,
  },
);
module.exports = mongoose.model('Client', ClientSchema);
