import Task from "../models/Task.js";
import Column from "../models/Column.js";
import cloudinary from "../utils/cloudinary.js";


// export const createTask = async (req, res) => {
//   const { title, description, status, priority, deadline, assignedTo, labels } = req.body;
//   const { columnId } = req.params;

//   try {
//     const column = await Column.findById(columnId);
//     if (!column) return res.status(404).json({ message: "Column not found" });

//     const task = new Task({
//       title,
//       description,
//       status,
//       priority,
//       deadline,
//       assignedTo,
//       labels,
//       column: columnId,
//       board: column.board, // ✅ derive from column
//     });

//     await task.save();
//     await Column.findByIdAndUpdate(columnId, { $push: { tasks: task._id } });

//     // Emit socket event
//     if (req.io && column.board) {
//       req.io.to(column.board.toString()).emit("taskCreated", { columnId, task });
//     }

//     res.status(201).json({ message: "Task created successfully", task });
//   } catch (error) {
//     console.error("Error creating task:", error);
//     res.status(500).json({ message: "Internal server error" });
//   }
// };

export const createTask = async (req, res) => {
  const {
    title,
    description,
    status,
    priority,
    deadline,
    assignedTo,
    labels,
    boardId, // optional fallback
  } = req.body;

  const { columnId } = req.params;

  try {
    // 1️⃣ Find column
    const column = await Column.findById(columnId);
    if (!column) return res.status(404).json({ message: "Column not found" });

    // 2️⃣ Determine board
    const board = column.board || boardId;
    if (!board) {
      return res.status(400).json({
        message:
          "Cannot create task: column does not have a board and no boardId provided.",
      });
    }

    // 3️⃣ Create task
    const task = new Task({
      title,
      description,
      status,
      priority,
      deadline,
      assignedTo,
      labels,
      column: columnId,
      board, // ✅ guaranteed to exist
      attachments: [], // default empty array
    });

    await task.save();

    // 4️⃣ Add task to column
    await Column.findByIdAndUpdate(columnId, { $push: { tasks: task._id } });

    // 5️⃣ Emit socket event (if io exists)
    if (req.io) {
      req.io.to(board.toString()).emit("taskCreated", { columnId, task });
    }

    // 6️⃣ Return response
    res.status(201).json({ message: "Task created successfully", task });
  } catch (error) {
    console.error("Error creating task:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
export const getTasksByColumn = async (req, res) => {
  const { columnId } = req.params;
  try {
    const tasks = await Task.find({ column: columnId }).populate('assignedTo', 'name email');
    // always send 200 with array (even if empty)
    return res.status(200).json({ tasks });
  } catch (error) {
    console.error("Error fetching tasks by column:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};


export const updateTask = async (req, res) => {
  const { taskId } = req.params;
  try {
    const task = await Task.findByIdAndUpdate(taskId, req.body, { new: true });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.status(200).json(task);
  } catch (error) {
    res.status(500).json({ message: "Update error" });
  }
};
// export const uploadAttachment = async (req, res) => {
//   try {
//     const { taskId } = req.params;
//     if (!req.file) return res.status(400).json({ message: "No file uploaded" });

//     const task = await Task.findById(taskId);
//     if (!task) return res.status(404).json({ message: "Task not found" });

//     // Upload file to Cloudinary
//     const result = await cloudinary.uploader.upload(req.file.path, {
//       folder: `tasks/${taskId}`, // optional folder in Cloudinary
//     });

//     const file = {
//       filename: req.file.originalname,
//       url: result.secure_url, // ✅ public URL
//       fileType: req.file.mimetype,
//       public_id: result.public_id,
//       uploadedAt: new Date(),
//     };

//     task.attachments.push(file);
//     await task.save();

//     res.status(200).json(task);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Attachment upload error", error: err });
//   }
// };

export const uploadAttachment = async (req, res) => {
  try {
    const { taskId } = req.params;
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    // ✅ Ensure task.board exists (for old tasks)
    if (!task.board) {
      const column = await Column.findById(task.column);
      if (!column?.board) {
        return res
          .status(400)
          .json({ message: "Task has no board and cannot save attachment." });
      }
      task.board = column.board;
    }

    // Upload file to Cloudinary
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: `tasks/${taskId}`, // optional folder in Cloudinary
    });

    const file = {
      filename: req.file.originalname,
      url: result.secure_url, // ✅ public URL
      fileType: req.file.mimetype,
      public_id: result.public_id,
      uploadedAt: new Date(),
    };

    task.attachments.push(file);
    await task.save();

    res.status(200).json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Attachment upload error", error: err });
  }
};

export const deleteTask = async (req, res) => {
  const { taskId } = req.params;
  try {
    const task = await Task.findByIdAndDelete(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    // Also remove from column
    await Column.findByIdAndUpdate(task.column, { $pull: { tasks: taskId } });

    res.status(200).json({ message: "Task deleted" });
  } catch (error) {
    res.status(500).json({ message: "Delete error" });
  }
};

export const setCoverImage = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { attachmentId } = req.body;

    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const attachment = task.attachments.id(attachmentId);
    if (!attachment) return res.status(404).json({ message: "Attachment not found" });

    task.coverImage = {
      url: attachment.url,
      public_id: attachment.public_id,
    };

    await task.save();
    res.status(200).json(task);
  } catch (err) {
    res.status(500).json({ message: "Set cover error", error: err });
  }
};

export const removeCoverImage = async (req, res) => {
  try {
    const { taskId } = req.params;

    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    task.coverImage = null;
    await task.save();

    res.status(200).json(task);
  } catch (err) {
    res.status(500).json({ message: "Remove cover error", error: err });
  }
};
export const deleteAttachment = async (req, res) => {
  try {
    const { taskId, attachmentId } = req.params;

    // 1️⃣ Find the task
    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    // 2️⃣ Ensure task has board (for old tasks)
    if (!task.board) {
      const column = await Column.findById(task.column);
      if (!column?.board) {
        return res
          .status(400)
          .json({ message: "Task has no board and cannot delete attachment." });
      }
      task.board = column.board;
    }

    // 3️⃣ Find attachment by _id or public_id
    const attachment = task.attachments.find(
      (att) => att._id.toString() === attachmentId || att.public_id === attachmentId
    );
    if (!attachment) {
      return res.status(404).json({ message: "Attachment not found" });
    }

    // 4️⃣ Delete file from Cloudinary
    await cloudinary.uploader.destroy(attachment.public_id);

    // 5️⃣ Remove attachment from task
    task.attachments = task.attachments.filter(
      (att) => att._id.toString() !== attachment._id.toString()
    );

    await task.save();

    res.status(200).json({ message: "Attachment deleted successfully", task });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Attachment deletion error", error: err.message });
  }
};

// export const deleteAttachment = async (req, res) => {
//   try {
//     const { taskId, attachmentId } = req.params;

//     const task = await Task.findById(taskId);
//     if (!task) return res.status(404).json({ message: "Task not found" });

//     // Find attachment
//     const attachment = task.attachments.id(attachmentId);
//     if (!attachment) return res.status(404).json({ message: "Attachment not found" });

//     // Remove from Cloudinary if public_id exists
//     if (attachment.public_id) {
//       await cloudinary.uploader.destroy(attachment.public_id);
//     }

//     // Remove from task
//     attachment.deleteOne();
//     await task.save();

//     res.status(200).json({ message: "Attachment deleted", task });
//   } catch (err) {
//     res.status(500).json({ message: "Delete attachment error", error: err });
//   }
// };
