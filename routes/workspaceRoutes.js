import { Router } from "express";
const workRouter = Router();
import { protect } from "../utils/token-manager.js";
import { getUserWorkspaces, createWorkspace, getWorkspaceById, addMemberToWorkspace, deleteWorkspace, removeMemberFromWorkspace } from "../controllers/workspaceControllers.js";

// Add a member
workRouter.post('/',protect , createWorkspace); // Create workspace
workRouter.get('/', protect, getUserWorkspaces); // Get all workspaces for user
workRouter.get('/:id', protect, getWorkspaceById); // Get single workspace by ID
workRouter.put('/:id/add-member',protect,  addMemberToWorkspace); 
workRouter.put('/:id/remove-member', protect, removeMemberFromWorkspace); // Remove a member
workRouter.delete('/:id', protect, deleteWorkspace); // Delete a workspace

export default workRouter;
