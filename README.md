# Luxber Salon Management System

A complete salon management system built with React, Node.js, and SQL Server.

## 🚀 Features

- **Dashboard**: Real-time statistics and overview
- **Services Management**: CRUD operations for salon services
- **Staff Management**: Employee management with roles and schedules
- **Customer Management**: Customer database with visit history
- **Booking System**: Appointment scheduling and management
- **Authentication**: JWT-based secure login system

## 🛠 Tech Stack

### Frontend
- React 18 with TypeScript
- Tailwind CSS + Shadcn/ui components
- Vite for development and building
- Lucide React for icons

### Backend
- Node.js with Express
- SQL Server database
- JWT authentication
- CORS enabled for cross-origin requests

## 📦 Project Structure

```
/workspace/
├── shadcn-ui/          # Frontend React application
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── lib/        # API client and utilities
│   │   └── App.tsx     # Main application
│   └── package.json
├── luxber-backend/     # Backend API server
│   ├── routes/         # API routes
│   ├── config/         # Database configuration
│   ├── scripts/        # Database setup scripts
│   └── server.js       # Main server file
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- SQL Server (local or remote)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd luxber-backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure database in `.env`:
```env
DB_SERVER=localhost
DB_DATABASE=luxber_salon
DB_USER=sa
DB_PASSWORD=your_password
DB_PORT=1433
JWT_SECRET=your_jwt_secret
PORT=5000
```

4. Run database setup:
```bash
node scripts/setup-database.js
node scripts/insert-sample-data.js
```

5. Start the server:
```bash
npm start
```

Backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd shadcn-ui
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

Frontend will run on `http://localhost:5174`

## 🔐 Authentication

Default admin credentials:
- Email: `admin@luxber.com`
- Password: `admin123`

## 📊 Database Schema

The system uses the following main tables:
- `services` - Salon services (haircut, manicure, etc.)
- `staff` - Employee information and roles
- `customers` - Customer database with visit history
- `bookings` - Appointment scheduling
- `users` - System users and authentication

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Services
- `GET /api/services` - Get all services
- `POST /api/services` - Create new service
- `PUT /api/services/:id` - Update service
- `DELETE /api/services/:id` - Delete service

### Staff
- `GET /api/staff` - Get all staff
- `POST /api/staff` - Create new staff member
- `PUT /api/staff/:id` - Update staff member
- `DELETE /api/staff/:id` - Delete staff member

### Customers
- `GET /api/customers` - Get all customers
- `POST /api/customers` - Create new customer
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer

### Bookings
- `GET /api/bookings` - Get all bookings
- `POST /api/bookings` - Create new booking
- `PUT /api/bookings/:id` - Update booking
- `DELETE /api/bookings/:id` - Delete booking

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics

## 🎯 Current Status

✅ **Completed Features:**
- Backend API with all CRUD operations
- Frontend dashboard with real-time data
- Authentication system with JWT
- Database integration with SQL Server
- Responsive UI with Tailwind CSS

⚠️ **In Progress:**
- Edit/Delete UI forms
- Advanced booking calendar
- Data validation and error handling

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 📞 Support

For support, email: support@luxber.com

---

**Built with ❤️ for salon management efficiency**