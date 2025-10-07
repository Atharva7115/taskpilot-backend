import Board from "../models/Board.js";
import Workspace from "../models/Workspace.js";

export const createBoard = async (req, res) => {
  const { title, workspace } = req.body;
  try {
    const foundWorkspace = await Workspace.findById(workspace); // renamed here
    if (!foundWorkspace) {
      return res.status(404).json({ message: "Workspace not found" });
    }

    const board = await Board.create({ title, workspace });
    res.status(201).json({ message: "Board created successfully", board });
  } catch (error) {
    console.error("Error creating board:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const updateBoard = async (req, res) => {
  try {
    const updated = await Board.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json({ board: updated });
  } catch (err) {
    res.status(500).json({ message: "Failed to update board" });
  }
};


 export const getBoardsByWorkspace = async (req, res) => {
    const { workspaceId } = req.params;
    try {
        const boards = await Board.find({ workspace: workspaceId }).populate('columns');
        if (!boards || boards.length === 0) {
            return res.status(404).json({ message: "No boards found for this workspace" });
        }
        res.status(200).json({ boards });
    } catch (error) {
        console.error("Error fetching boards by workspace:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export const getBoardById = async (req, res) => {
    const { id } = req.params;
    try {
        const board = await Board.findById(id).populate('columns');
        if (!board) {
            return res.status(404).json({ message: "Board not found" });
        }
        res.status(200).json({ board });
    } catch (error) {
        console.error("Error fetching board by ID:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export const deleteBoard = async (req, res) => {
    const { id } = req.params;
    try {
        const board = await Board.findByIdAndDelete(id);
        if (!board) {
            return res.status(404).json({ message: "Board not found" });
        }
        res.status(200).json({ message: "Board deleted successfully" });
    } catch (error) {
        console.error("Error deleting board:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}