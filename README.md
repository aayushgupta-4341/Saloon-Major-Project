# Salon Booking & Management System 💇

A MERN Stack-based Salon Booking & Management System that allows customers to explore salon services, choose stylists, book appointments, make payments and manage their bookings online.

## 📌 About the Project

The Salon Booking & Management System is designed to simplify the salon appointment process by providing an online platform for customers, stylists, salon owners and administrators.

Customers can browse services, select stylists, schedule appointments and track their booking status.

## ✨ Key Features

- Customer Registration and Login
- Phone Number Authentication with Demo OTP
- Home Page with Categories (Men, Women and Children)
- Salon and Stylist Listing
- Stylist Details and Services
- Add Services to Cart
- Appointment Booking
- Booking Request Accept / Reject
- Appointment Rescheduling
- Online Payment and Advance Payment (Test Mode)
- Customer Profile Management
- Order and Booking History
- Ratings and Reviews
- Admin Dashboard and Management

## 🛠️ Tech Stack

**Frontend**
- React.js
- HTML5
- CSS3
- JavaScript
- React Router

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB
- Mongoose

**Tools**
- Git & GitHub
- VS Code
- Postman
- MongoDB Atlas

## 👥 User Roles

1. **Customer:** Browse services, select stylists, book appointments and manage profiles.
2. **Stylist:** Manage appointment requests and booking schedules.
3. **Salon Owner:** Manage salon-related information and requests.
4. **Admin:** Monitor and manage the overall system.

## 📂 Project Structure

```text
salon-booking-system/
│
├── client/              # React Frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── assets/
│   │   └── App.jsx
│   └── package.json
│
├── server/              # Node.js Backend
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   └── server.js
│
├── README.md
└── .gitignore
```

## ⚙️ Installation and Setup

**1. Clone the repository**

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd salon-booking-system
```

**2. Install frontend dependencies**

```bash
cd client
npm install
```

**3. Install backend dependencies**

```bash
cd ../server
npm install
```

**4. Configure environment variables**

Create a `.env` file inside the server folder.

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

**5. Run the backend**

```bash
cd server
npm run dev
```

**6. Run the frontend**

Open another terminal:

```bash
cd client
npm run dev
```

## 🗄️ Database

MongoDB is used to store application data, including:

- Users
- Salons
- Stylists
- Services
- Appointments
- Payments
- Reviews

## 👨‍💻 Development Team

This project is developed collaboratively by a team of developers using Git and GitHub.

Each member works on an assigned module using separate feature branches. Changes are integrated through Pull Requests.

## 🚀 Project Status

Project development and integration are in progress.

## 📄 License

This project is developed for educational and learning purposes.
