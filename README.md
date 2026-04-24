# 🚀 TaskFlow (Frontend)

A modern full-stack task management web application built with Next.js, featuring secure authentication and real-time task operations.

---

## 🌐 Live Demo

* 🔗 Frontend: https://task-flow-api-frontend.vercel.app/
* 🔗 Backend API: https://taskflow-api-b8d2.onrender.com

---

## 🔥 Features

* User Signup & Login
* JWT-based authentication
* Protected dashboard routes
* Create, update, delete tasks
* User-specific task management
* Responsive UI with clean design

---

## 🛠️ Tech Stack

* Next.js (App Router)
* React.js
* Axios
* Tailwind CSS
* REST API Integration

---

## 📁 Folder Structure

/app
├── login
├── signup
├── dashboard
├── page.tsx
└── layout.tsx

/lib
└── api.js

---

## 🔐 Authentication Flow

* User logs in → receives JWT token
* Token stored in localStorage
* Token sent in Authorization header
* Protected routes verified on dashboard

---

## ⚙️ Environment Variables

Create `.env.local`:

NEXT_PUBLIC_API_URL=https://taskflow-api-b8d2.onrender.com/api

---

## 🚀 Getting Started

1. Install dependencies:

npm install

2. Run development server:

npm run dev

3. Open:

http://localhost:3000

---

## 🌍 Deployment

* Frontend deployed on Vercel
* Backend deployed on Render
* Database hosted on MongoDB Atlas

---

## 🧠 Key Highlights

* Clean architecture with API abstraction
* Secure authentication handling
* Scalable folder structure
* Real-world full-stack implementation

---

## 👨‍💻 Author

Ashish
