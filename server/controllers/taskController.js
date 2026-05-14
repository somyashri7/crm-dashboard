const Task = require('../models/Task');
const nodemailer = require('nodemailer');
const User = require('../models/User');

const sendTaskEmail = async (toEmail, toName, taskTitle) => {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
    });
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: toEmail,
      subject: `New Task Assigned: ${taskTitle}`,
      html: `<h3>Hi ${toName},</h3><p>You have been assigned a new task: <strong>${taskTitle}</strong></p><p>Please log in to the CRM dashboard to view details.</p>`
    });
  } catch (err) {
    console.log('Email error:', err.message);
  }
};

const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find()
      .populate('project', 'title')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name');
    res.json(tasks);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const createTask = async (req, res) => {
  try {
    const task = await Task.create({ ...req.body, createdBy: req.user.id });

    // Send email notification to assigned user
    if (req.body.assignedTo) {
      const assignedUser = await User.findById(req.body.assignedTo);
      if (assignedUser) {
        await sendTaskEmail(assignedUser.email, assignedUser.name, task.title);
      }
    }
    res.status(201).json(task);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const updateTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const deleteTask = async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: 'Task deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { getTasks, createTask, updateTask, deleteTask };