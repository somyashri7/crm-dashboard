const express = require('express');
const router = express.Router();
const Client = require('../models/Client');
const Project = require('../models/Project');
const Task = require('../models/Task');

router.get('/stats', async (req, res) => {
  try {
    const totalClients = await Client.countDocuments();
    const activeProjects = await Project.countDocuments({ status: 'active' });
    const completedProjects = await Project.countDocuments({ status: 'completed' });
    const totalTasks = await Task.countDocuments();
    const pendingTasks = await Task.countDocuments({ status: 'todo' });
    const doneTasks = await Task.countDocuments({ status: 'done' });
    const recentClients = await Client.find().sort({ createdAt: -1 }).limit(5);
    const recentProjects = await Project.find().sort({ createdAt: -1 }).limit(5);

    res.json({
      stats: { totalClients, activeProjects, completedProjects, totalTasks, pendingTasks, doneTasks },
      recentClients,
      recentProjects
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;