import Column from "../models/Column.js";

// ✅ Create a column
export const createColumn = async (req, res) => {
  try {
    const { boardId } = req.params;
    const { title } = req.body;

    const newColumn = await Column.create({ board: boardId, title });

    // 🔥 Emit real-time event
    req.io.to(boardId).emit("columnCreated", newColumn);

    res.status(201).json(newColumn);
  } catch (error) {
    res.status(500).json({ error: "Failed to create column" });
  }
};

// ✅ Get columns by board
export const getColumnsByBoard = async (req, res) => {
  try {
    const { boardId } = req.params;
    const columns = await Column.find({ board: boardId }).populate("tasks");
    res.json(columns);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch columns" });
  }
};

// ✅ Update a column
export const updateColumn = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Column.findByIdAndUpdate(id, req.body, { new: true });

    // 🔥 Emit real-time update
    req.io.to(updated.board.toString()).emit("columnUpdated", updated);

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: "Failed to update column" });
  }
};

// ✅ Delete a column
export const deleteColumn = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Column.findByIdAndDelete(id);

    // 🔥 Emit real-time delete
    req.io.to(deleted.board.toString()).emit("columnDeleted", { columnId: id });

    res.json({ message: "Column deleted", columnId: id });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete column" });
  }
};