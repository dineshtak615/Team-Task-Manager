const express = require('express');
const Task = require('../models/Task');
const Project = require('../models/Project');
const protect = require('../middleware/Auth');

const router = express.Router();

// Get dashboard stats for a project
router.get('/project/:projectId', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId).populate(
      'members.user',
      'name email'
    );

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const requester = project.members.find((m) => m.user._id.toString() === req.user.id);
    if (!requester) {
      return res.status(403).json({ message: 'Not authorized to access this project' });
    }

    const taskQuery = { project: req.params.projectId };
    if (requester.role !== 'Admin') {
      taskQuery.assignedTo = req.user.id;
    }

    const tasks = await Task.find(taskQuery);

    const totalTasks = tasks.length;
    const tasksByStatus = {
      'To Do': tasks.filter((t) => t.status === 'To Do').length,
      'In Progress': tasks.filter((t) => t.status === 'In Progress').length,
      Done: tasks.filter((t) => t.status === 'Done').length,
    };

    const overdueTasks = tasks.filter(
      (t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'Done'
    ).length;

    const tasksPerUser = {};
    project.members.forEach((member) => {
      const userId = member.user._id.toString();
      const userTasks = tasks.filter((t) => t.assignedTo && t.assignedTo.toString() === userId);
      tasksPerUser[userId] = {
        name: member.user.name || member.user.email,
        assigned: userTasks.length,
        completed: userTasks.filter((t) => t.status === 'Done').length,
      };
    });

    res.status(200).json({
      success: true,
      stats: {
        totalTasks,
        tasksByStatus,
        overdueTasks,
        tasksPerUser,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user's dashboard
router.get('/user/stats', protect, async (req, res) => {
  try {
    const projects = await Project.find({
      'members.user': req.user.id,
    });

    const tasks = await Task.find({
      project: { $in: projects.map((p) => p._id) },
    });

    const totalTasks = tasks.length;
    const assignedTasks = tasks.filter(
      (t) => t.assignedTo && t.assignedTo.toString() === req.user.id
    );
    const myTasksByStatus = {
      'To Do': assignedTasks.filter((t) => t.status === 'To Do').length,
      'In Progress': assignedTasks.filter((t) => t.status === 'In Progress').length,
      Done: assignedTasks.filter((t) => t.status === 'Done').length,
    };

    const overdueTasks = assignedTasks.filter(
      (t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'Done'
    ).length;

    res.status(200).json({
      success: true,
      stats: {
        projectsCount: projects.length,
        totalTasks,
        myTasksByStatus,
        overdueTasks,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
