import { Router } from "express";
import { protect } from "../utils/token-manager.js";
import {
  createColumn,
  getColumnsByBoard,
  updateColumn,
  deleteColumn,
} from "../controllers/listControllers.js";

const listRouter = Router();

//  Create column in a board
listRouter.post("/board/:boardId", protect, createColumn);

//  Get all columns for a board
listRouter.get("/board/:boardId", protect, getColumnsByBoard);

//  Update a column
listRouter.put("/:id", protect, updateColumn);

//  Delete a column
listRouter.delete("/:id", protect, deleteColumn);

export default listRouter;
