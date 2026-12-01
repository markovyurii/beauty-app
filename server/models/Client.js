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
    telegramChatId: {
      type: String,
      default: '',
      trim: true,
    },
  },

  {
    timestamps: true,
  },
);
ClientSchema.index({ phone: 1, masterId: 1 }, { unique: true });
module.exports = mongoose.model('Client', ClientSchema);
