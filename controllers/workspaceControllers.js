import Workspace from '../models/Workspace.js';
import User from '../models/User.js';

export const createWorkspace = async (req, res) => {
    const {name ,description }= req.body;
    try {
        const workspace = new Workspace({
            name ,
            description,
            createdBy: req.user.id,
            members: [req.user.id]
        })
        await workspace.save();
  return res.status(201).json({ message: 'Workspace created', workspace });
    } catch(error) {
        console.error("Error creating workspace:", error);
        return res.status(500).json({ message: "Server error" });
    }
}

export const getUserWorkspaces = async (req,res) => {
    try { 
        const workspaces = await Workspace.find({members : req.user.id})
        if (!workspaces || workspaces.length === 0) {
            return res.status(404).json({ message: "No workspaces found" });
        }
        return res.status(200).json({ workspaces });
    } catch(error) {
        console.error("Error fetching user workspaces:", error);
        return res.status(500).json({ message: "Server error" });
    }
}

export const getWorkspaceById = async (req, res) => {
  const { id } = req.params;

  try {
    const workspace = await Workspace.findById(id).populate('members', 'name email');

    if (!workspace) {
      return res.status(404).json({ message: "Workspace not found" });
    }

    return res.status(200).json({ workspace }); // ✅ Fixed typo
  } catch (error) {
    console.error("Error fetching workspace by ID:", error);
    return res.status(500).json({ message: "Server error" });
  }
};


export const addMemberToWorkspace = async (req, res) => {
  try {
    const { id } = req.params; // matches route param name
    const { email } = req.body;

    // 1. Find the user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    console.log("Workspace ID:", id, "User ID:", user._id);

    // 2. Find the workspace
    const workspace = await Workspace.findById(id);
    if (!workspace) {
      return res.status(404).json({ message: 'Workspace not found' });
    }

    // Prevent duplicates
    if (workspace.members.some(memberId => memberId.equals(user._id))) {
      return res.status(400).json({ message: 'User already a member' });
    }

    // 3. Add member and save
    workspace.members.push(user._id);
    await workspace.save();

    res.status(200).json({ message: 'Member added successfully', workspace });
  } catch (err) {
    console.error('Error adding member to workspace:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};


export const deleteWorkspace = async (req, res) => {
  const { id } = req.params;

  try {
    const workspace = await Workspace.findById(id);
    if (!workspace) {
      return res.status(404).json({ message: 'Workspace not found' });
    }

    // Only the creator can delete the workspace
    if (workspace.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the creator can delete the workspace' });
    }

    // Delete all boards in the workspace
    const boards = await Board.find({ workspace: id });

    for (const board of boards) {
      // Delete all columns and tasks in the board
      await Column.deleteMany({ board: board._id });
      await Task.deleteMany({ board: board._id });
    }

    await Board.deleteMany({ workspace: id });

    // Remove workspace reference from all users
    await User.updateMany(
      { workspace: id },
      { $pull: { workspace: id } }
    );

    // Finally, delete the workspace
    await workspace.deleteOne();

    return res.status(200).json({ message: 'Workspace and all related data deleted successfully' });

  } catch (error) {
    console.error("Error deleting workspace:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const removeMemberFromWorkspace = async (req, res) => {
  try {
    const { id } = req.params;
    const { email } = req.body;

    // 1. Find the user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // 2. Find the workspace
    const workspace = await Workspace.findById(id);
    if (!workspace) {
      return res.status(404).json({ message: 'Workspace not found' });
    }

    // 3. Check if user is a member of the workspace
    const isMember = workspace.members.some(memberId => memberId.equals(user._id));
    if (!isMember) {
      return res.status(400).json({ message: 'User is not a member of this workspace' });
    }

    // 4. Check if the user is the creator (cannot remove creator)
    if (workspace.createdBy.equals(user._id)) {
      return res.status(400).json({ message: 'Cannot remove the workspace creator' });
    }

    // 5. Remove member from workspace
    workspace.members = workspace.members.filter(memberId => !memberId.equals(user._id));
    await workspace.save();

    // 6. Remove workspace from user's workspace array
    user.workspace = user.workspace.filter(workspaceId => !workspaceId.equals(workspace._id));
    await user.save();

    res.status(200).json({ message: 'Member removed successfully', workspace });
  } catch (err) {
    console.error('Error removing member from workspace:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};
