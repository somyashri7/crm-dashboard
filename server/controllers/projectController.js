const Project = require('../models/Project');

const getProjects = async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('client', 'name company')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name');
    res.json(projects);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const createProject = async (req, res) => {
  try {
    const project = await Project.create({ ...req.body, createdBy: req.user.id });
    res.status(201).json(project);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const updateProject = async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json(project);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const deleteProject = async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id);
    res.json({ message: 'Project deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { getProjects, createProject, updateProject, deleteProject };