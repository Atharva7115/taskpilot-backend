import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  status: { type: String, default: 'todo' }, // 'todo', 'in-progress', 'done'
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  deadline: Date,
  column: { type: mongoose.Schema.Types.ObjectId, ref: 'Column', required: true },
   board: { type: mongoose.Schema.Types.ObjectId, ref: 'Board', required: true }, 
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' } ,
  attachments: [{
    filename: String,
    url: String, // path to file or cloud URL (like Cloudinary)
    fileType: String, // e.g. 'image/png', 'application/pdf'
     public_id: String, 
    uploadedAt: { type: Date, default: Date.now }
  }] ,
  coverImage: {
  url: String,
  public_id: String,
}
,
  
  labels: [{
    name: String,      // e.g., "Bug"
    color: String      // e.g., "#ff4d4f" or predefined like "red"
  }]
}, { timestamps: true });

export default mongoose.model('Task', taskSchema);
