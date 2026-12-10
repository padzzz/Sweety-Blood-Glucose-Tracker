# Sweety – Blood Glucose Tracker

A full-stack web application to record, manage, and monitor daily blood glucose readings with interactive dashboards and reports.

## About the Project

Sweety is a blood glucose tracking application designed to help users maintain their glucose reading history. Users can register, log in, add readings, edit or delete records, and view daily and monthly reports.

## Features

- User Registration and Login
- Secure User Authentication
- Add Blood Glucose Readings
- Edit Existing Readings
- Delete Glucose Readings
- Dashboard with Reading Statistics
- Daily Glucose Reports
- Monthly Glucose Reports
- Reading History
- Database Integration

## Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

### Backend
- Node.js
- Express.js
- REST API
- JWT Authentication
- bcrypt

### Database
- PostgreSQL

### Development Tools
- Visual Studio Code
- Git
- GitHub
- Postman

## Project Structure

```text
Sweety/
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── App.js
│       └── index.css
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   └── seed.js
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/padzzz/Sweety-Blood-Glucose-Tracker.git
cd Sweety-Blood-Glucose-Tracker
```

### 2. Backend Setup

```bash
cd server
npm install
```

Configure your database connection and environment variables using the provided example configuration.

Start the backend using the start script defined in `server/package.json`.

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL displayed in your terminal.

## Application Modules

| Module | Description |
|---|---|
| Register | Create a new account |
| Login | Authenticate users |
| Dashboard | View glucose statistics |
| Reading | Add, edit, and delete readings |
| Daily Report | View daily reading summaries |
| Monthly Report | View monthly reading summaries |

## Author

**Padma K.**

GitHub: https://github.com/padzzz

## Project Repository

https://github.com/padzzz/Sweety-Blood-Glucose-Tracker

---

**Sweety – Making Blood Glucose Tracking Simple and Organized.**