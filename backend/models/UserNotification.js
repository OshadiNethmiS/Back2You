const mongoose = require('mongoose');

const userNotificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, // null means public / system-wide
  message: { type: String, required: true },
  type: {
    type: String,
    enum: ['new_post', 'new_comment', 'item_found'],
    required: true
  },
  referenceId: { type: mongoose.Schema.Types.ObjectId } // itemId or other target references
}, { timestamps: true });

module.exports = mongoose.model('UserNotification', userNotificationSchema);
