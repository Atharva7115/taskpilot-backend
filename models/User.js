import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  bio: {
    type: String,
    default: ""
  },
  avatar: {
    type: String,
    default: ""
  },
  role: {
    type: String,
    default: "Member"
  },
  workspace: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Workspace' }]
}, { timestamps: true });

export default mongoose.model('User', userSchema);
