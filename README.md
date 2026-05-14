# 🏢 CRM Dashboard — B2B Client Management System

> A production-ready full-stack CRM built for managing B2B clients, tracking projects, and monitoring team task performance — developed during internship at Gravitasss.

## 🚀 Live Demo
Coming Soon — Deployment in progress

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Tailwind CSS, Chart.js |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| Auth | JWT (Role-based — Admin, Manager, Employee) |
| Email | Nodemailer |

## ✨ Features

- 🔐 JWT Authentication with role-based access control
- 👥 Client management — Add, view, update, delete clients
- 📁 Project tracking — Active, Completed, On Hold status
- ✅ Kanban-style task board — Todo, In Progress, Done
- 📊 Real-time analytics dashboard with Chart.js
- 📧 Automated email notifications on task assignment
- 📱 Fully responsive UI

## 📁 Project Structure
crm-dashboard/
├── client/          → React.js Frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   └── utils/
└── server/          → Node.js Backend
├── models/
├── routes/
├── controllers/
└── index.js




## 🏃 Run Locally

### Backend
```bash
cd server
npm install
npm run dev
```

### Frontend
```bash
cd client
npm install
npm start
```

## 🔑 Environment Variables
Create `.env` in server folder:

PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
EMAIL_USER=your_email
EMAIL_PASS=your_app_password

## 👩‍💻 Developer
**Soumya Shrivastava**
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-blue)](https://linkedin.com/in/somyashrivastavaa)
[![GitHub](https://img.shields.io/badge/GitHub-Follow-black)](https://github.com/somyashri7)