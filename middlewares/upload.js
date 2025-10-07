import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../utils/cloudinary.js";

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "task_attachments", // Cloudinary folder name
    resource_type: "auto",      // allows images, pdfs, etc
  },
});

const upload = multer({ storage });
export default upload;
