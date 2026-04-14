const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const Task = require('../models/Task');
const Worker = require('../models/Worker');
const Material = require('../models/Material');
const { protect } = require('../middleware/auth');

// GET /api/dashboard/stats
router.get('/stats', protect, async (req, res) => {
  try {
    const [projects, tasks, workers, materials] = await Promise.all([
      Project.find(),
      Task.find(),
      Worker.find(),
      Material.find()
    ]);

    const totalBudget = projects.reduce((s, p) => s + p.budget, 0);
    const totalSpent = projects.reduce((s, p) => s + p.spent, 0);
    const totalMaterialCost = materials.reduce((s, m) => s + (m.totalCost || 0), 0);

    res.json({
      projects: {
        total: projects.length,
        planning: projects.filter(p => p.status === 'planning').length,
        inProgress: projects.filter(p => p.status === 'in-progress').length,
        completed: projects.filter(p => p.status === 'completed').length,
        onHold: projects.filter(p => p.status === 'on-hold').length,
      },
      tasks: {
        total: tasks.length,
        todo: tasks.filter(t => t.status === 'todo').length,
        inProgress: tasks.filter(t => t.status === 'in-progress').length,
        done: tasks.filter(t => t.status === 'done').length,
      },
      workers: {
        total: workers.length,
        available: workers.filter(w => w.status === 'available').length,
        assigned: workers.filter(w => w.status === 'assigned').length,
      },
      budget: { total: totalBudget, spent: totalSpent, materialCost: totalMaterialCost },
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
