const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

dotenv.config();

const app = express();
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:3001',
    'https://crm-dashboard-eight-brown.vercel.app',
    'https://crm-dashboard-git-main-somyas-projects-7d273904.vercel.app'
  ],
  credentials: true
}));
app.use(express.json());

// ── Import Models ──
const User = require('./models/User');
const Client = require('./models/Client');
const Project = require('./models/Project');
const Task = require('./models/Task');

// ── TEST ROUTE ──
app.get('/', (req, res) => {
  res.json({ message: 'CRM API is running' });
});

// ── AUTH MIDDLEWARE ──
const protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
      return next();
    }
    return res.status(401).json({ message: 'Not authorized' });
  } catch (err) {
    return res.status(401).json({ message: 'Token failed' });
  }
};

// ── AUTH ROUTES ──
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'User already exists' });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, role });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    return res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    return res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

app.get('/api/auth/me', protect, async (req, res) => {
  return res.json(req.user);
});

// ── CLIENT ROUTES ──
app.get('/api/clients', protect, async (req, res) => {
  try {
    const clients = await Client.find().sort({ createdAt: -1 });
    return res.json(clients);
  } catch (err) { return res.status(500).json({ message: err.message }); }
});

app.post('/api/clients', protect, async (req, res) => {
  try {
    const client = await Client.create({ ...req.body, createdBy: req.user._id });
    return res.status(201).json(client);
  } catch (err) { return res.status(500).json({ message: err.message }); }
});

app.put('/api/clients/:id', protect, async (req, res) => {
  try {
    const client = await Client.findByIdAndUpdate(req.params.id, req.body, { new: true });
    return res.json(client);
  } catch (err) { return res.status(500).json({ message: err.message }); }
});

app.delete('/api/clients/:id', protect, async (req, res) => {
  try {
    await Client.findByIdAndDelete(req.params.id);
    return res.json({ message: 'Client deleted' });
  } catch (err) { return res.status(500).json({ message: err.message }); }
});

// ── PROJECT ROUTES ──
app.get('/api/projects', protect, async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('client', 'name company')
      .sort({ createdAt: -1 });
    return res.json(projects);
  } catch (err) { return res.status(500).json({ message: err.message }); }
});

app.post('/api/projects', protect, async (req, res) => {
  try {
    const project = await Project.create({ ...req.body, createdBy: req.user._id });
    return res.status(201).json(project);
  } catch (err) { return res.status(500).json({ message: err.message }); }
});

app.put('/api/projects/:id', protect, async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true });
    return res.json(project);
  } catch (err) { return res.status(500).json({ message: err.message }); }
});

app.delete('/api/projects/:id', protect, async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id);
    return res.json({ message: 'Project deleted' });
  } catch (err) { return res.status(500).json({ message: err.message }); }
});

// ── TASK ROUTES ──
app.get('/api/tasks', protect, async (req, res) => {
  try {
    const tasks = await Task.find()
      .populate('project', 'title')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });
    return res.json(tasks);
  } catch (err) { return res.status(500).json({ message: err.message }); }
});

app.post('/api/tasks', protect, async (req, res) => {
  try {
    const task = await Task.create({ ...req.body, createdBy: req.user._id });
    return res.status(201).json(task);
  } catch (err) { return res.status(500).json({ message: err.message }); }
});

app.put('/api/tasks/:id', protect, async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
    return res.json(task);
  } catch (err) { return res.status(500).json({ message: err.message }); }
});

app.delete('/api/tasks/:id', protect, async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    return res.json({ message: 'Task deleted' });
  } catch (err) { return res.status(500).json({ message: err.message }); }
});

// ── DASHBOARD ROUTE ──
app.get('/api/dashboard/stats', protect, async (req, res) => {
  try {
    const totalClients = await Client.countDocuments();
    const activeProjects = await Project.countDocuments({ status: 'active' });
    const completedProjects = await Project.countDocuments({ status: 'completed' });
    const totalTasks = await Task.countDocuments();
    const pendingTasks = await Task.countDocuments({ status: 'todo' });
    const doneTasks = await Task.countDocuments({ status: 'done' });
    const recentClients = await Client.find().sort({ createdAt: -1 }).limit(5);
    const recentProjects = await Project.find()
      .populate('client', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    return res.json({
      stats: { totalClients, activeProjects, completedProjects, totalTasks, pendingTasks, doneTasks },
      recentClients,
      recentProjects
    });
  } catch (err) { return res.status(500).json({ message: err.message }); }
});

// ── START SERVER ──
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB Connected Successfully');
    app.listen(process.env.PORT || 5000, () => {
      console.log(`✅ Server running on port ${process.env.PORT || 5000}`);
    });
  })
  .catch((err) => {
    console.log('❌ MongoDB connection failed:', err.message);
  });