const express = require('express');
const Task = require('../models/Task');
const Project = require('../models/Project');
const protect = require('../middleware/Auth');

const router = express.Router();

// Create task
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, project, assignedTo, priority, dueDate } = req.body;

    if (!title || !project) {
      return res.status(400).json({ message: 'Please provide title and project' });
    }

    // Check if user is part of project
    const projectDoc = await Project.findById(project);
    if (!projectDoc) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const requester = projectDoc.members.find((m) => m.user.toString() === req.user.id);
    if (!requester || requester.role !== 'Admin') {
      return res.status(403).json({ message: 'Only project admins can create tasks' });
    }

    if (assignedTo) {
      const isAssigneeMember = projectDoc.members.some((m) => m.user.toString() === assignedTo);
      if (!isAssigneeMember) {
        return res.status(400).json({ message: 'Assignee must be a project member' });
      }
    }

    const task = await Task.create({
      title,
      description,
      project,
      assignedTo: assignedTo || undefined,
      priority,
      dueDate,
      createdBy: req.user.id,
    });

    await task.populate('assignedTo', 'name email');
    await task.populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      task,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all tasks for a project
router.get('/project/:projectId', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const requester = project.members.find((m) => m.user.toString() === req.user.id);
    if (!requester) {
      return res.status(403).json({ message: 'Not authorized to access this project' });
    }

    const taskQuery = { project: req.params.projectId };
    if (requester.role !== 'Admin') {
      taskQuery.assignedTo = req.user.id;
    }

    const tasks = await Task.find(taskQuery)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      tasks,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get task by ID
router.get('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .populate('project');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if user is part of project
    const project = await Project.findById(task.project);
    const isMember = project.members.some((m) => m.user.toString() === req.user.id);
    if (!isMember) {
      return res.status(403).json({ message: 'Not authorized to access this task' });
    }

    res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update task
router.put('/:id', protect, async (req, res) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check authorization
    const project = await Project.findById(task.project);
    const requester = project.members.find((m) => m.user.toString() === req.user.id);
    const isAdmin = requester?.role === 'Admin';
    const isAssigned = task.assignedTo && task.assignedTo.toString() === req.user.id;

    if (!isAdmin && !isAssigned) {
      return res.status(403).json({ message: 'Not authorized to update this task' });
    }

    const allowedUpdates = isAdmin ? req.body : { status: req.body.status };
    if (!allowedUpdates.status && !isAdmin) {
      return res.status(400).json({ message: 'Members can only update task status' });
    }

    if (allowedUpdates.assignedTo) {
      const isAssigneeMember = project.members.some(
        (m) => m.user.toString() === allowedUpdates.assignedTo
      );
      if (!isAssigneeMember) {
        return res.status(400).json({ message: 'Assignee must be a project member' });
      }
    }

    task = await Task.findByIdAndUpdate(req.params.id, allowedUpdates, {
      new: true,
      runValidators: true,
    })
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete task
router.delete('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check authorization
    const project = await Project.findById(task.project);
    const requester = project.members.find((m) => m.user.toString() === req.user.id);
    const isAdmin = requester?.role === 'Admin';

    if (!isAdmin) {
      return res.status(403).json({ message: 'Only project admins can delete tasks' });
    }

    await Task.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Task deleted',
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
