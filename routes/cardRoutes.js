import { Router } from 'express';
import { protect } from '../utils/token-manager.js';
import upload from '../middlewares/upload.js';
import { createTask ,getTasksByColumn ,updateTask ,deleteTask  ,uploadAttachment ,deleteAttachment ,setCoverImage ,removeCoverImage} from '../controllers/taskControllers.js';
const taskrouter = Router();
taskrouter.post("/:columnId", protect, createTask);
taskrouter.get("/column/:columnId", protect, getTasksByColumn);
taskrouter.put("/:taskId", protect, updateTask);
taskrouter.delete("/:taskId", protect, deleteTask);

taskrouter.post("/:taskId/attachments", protect, upload.single("file"), uploadAttachment);
taskrouter.delete("/:taskId/attachments/:attachmentId", protect, deleteAttachment);

// 🖼️ Cover Image
taskrouter.put("/:taskId/cover", protect, setCoverImage);
taskrouter.delete("/:taskId/cover", protect, removeCoverImage);

export default taskrouter;