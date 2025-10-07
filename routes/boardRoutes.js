import { Router } from 'express';
import { protect } from '../utils/token-manager.js';
import { createBoard , getBoardById ,getBoardsByWorkspace ,deleteBoard ,updateBoard} from '../controllers/boardControllers.js';

const boardRouter = Router();

boardRouter.post('/' , protect, createBoard); // Create a new board
 // In routes/board.js
boardRouter.put('/:id', protect, updateBoard);

boardRouter.get('/workspace/:workspaceId', protect, getBoardsByWorkspace); // Get boards by workspace
boardRouter.get('/:id', protect, getBoardById); // Get board by ID
boardRouter.delete('/:id', protect, deleteBoard); // Delete board

export default boardRouter;
