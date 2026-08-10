# Intelligent Complaint Routing and Automated Incident Reporting System — CivicSense

AI + IoT powered civic complaint management with role-based dashboards for Users, Staff, and Admins.

---

## Key Features

* **AI-Powered Classification**: Automatically classifies complaints into categories, priorities, and departments using a dedicated ML service.
* **IoT Integration**: Seamlessly receives automated complaint triggers from ESP32 IoT sensors (e.g., waste bin levels, water leaks, gas).
* **Role-Based Dashboards**: Tailored interfaces for Users, Staff, and Administrators to manage, track, and resolve complaints.
* **Email Notification System**: Real-time email alerts for users when submitting complaints or receiving status updates, and notifications for staff/admins.
* **Media Uploads**: Users can upload files/photos when submitting a complaint, and staff can upload resolution proofs.
* **Complaint Repetition Tracking**: Intelligently tracks and flags if the same issue or similar complaints are reported repeatedly in the same area.
* **Advanced Analytics**: Visual analytics dashboard for Admins and Staff to track department performance, complaint statuses, and IoT triggers.

---

## Quick Start

### Option A — Manual (Recommended for development)

**1. MySQL**
```sql
CREATE DATABASE complaint_db;
```

**2. Backend (Spring Boot)**
```bash
cd backend
# Edit src/main/resources/application.properties → set your MySQL password and Gmail SMTP App Password
mvn spring-boot:run
# Runs on http://localhost:8080
```

**3. ML Service (Python)**
```bash
cd ml-service
pip install -r requirements.txt
python app.py
# Runs on http://localhost:5000
```

**4. Frontend (React)**
```bash
cd frontend
npm install
npm start
# Runs on http://localhost:3000
```

### Option B — Docker Compose
```bash
docker-compose up --build
# Frontend → http://localhost:3000
# Backend  → http://localhost:8080
# ML       → http://localhost:5000
```

---

## Default Accounts (auto-seeded on first run)

| Role  | Email                        | Password  | Department        |
|-------|------------------------------|-----------|-------------------|
| Admin | admin@civicsense.com         | admin123  | —                 |
| Staff | water@civicsense.com         | staff123  | Water Department  |
| Staff | waste@civicsense.com         | staff123  | Waste Management  |
| Staff | electricity@civicsense.com   | staff123  | Electricity       |
| Staff | transport@civicsense.com     | staff123  | Transport         |
| Staff | airquality@civicsense.com    | staff123  | Air Quality       |
| Staff | maintenance@civicsense.com   | staff123  | Maintenance       |
| Staff | staff@civicsense.com         | staff123  | General           |
| User  | Register via /register       | —         | —                 |

---

## Architecture

```
React Frontend (port 3000)
      ↓  JWT Auth + Multipart File Uploads
Spring Boot Backend (port 8080)
      ↓  REST + SMTP Email Notifications
ML Flask Service (port 5000)   ←── Classifies text into dept/priority & Tracks Repetitions
      ↓
MySQL Database (port 3306)
      ↑
ESP32 IoT Sensors  ─── POST /api/iot/complaint
```

---

## Complaint Flow

1. User logs in → submits a complaint (with optional photo/file upload).
2. Backend sends text to ML service → gets category, priority, department, and checks for repetition tracking.
3. System auto-assigns to the first staff member in that department.
4. Staff member and User receive automated Email Notifications about the assignment.
5. Staff member sees it in their department queue.
6. Staff updates status (can upload resolution proofs) → user gets notified via email.
7. Admin can reassign, override, or manage all users and view repetition tracking insights.

---

## ESP32 Setup

1. Open `iot/esp32_code.ino` in Arduino IDE
2. Set `WIFI_SSID`, `WIFI_PASS`, `SERVER_URL` to your backend IP
3. Wire sensors as documented in the `.ino` file comments
4. Upload to your ESP32 board

Sensors supported: MQ-2 (gas/smoke), HC-SR04 (waste bin level), YF-S201 (water flow/leak)

---

## API Reference

| Method | Endpoint                        | Role         | Description |
|--------|---------------------------------|--------------|-------------|
| POST   | /api/auth/register              | Public       | Register new user |
| POST   | /api/auth/login                 | Public       | Authenticate user |
| POST   | /api/complaint                  | USER         | Submit complaint (supports `file` upload) |
| GET    | /api/complaint/mine             | USER         | Get user's complaints |
| GET    | /api/complaint/assigned         | STAFF        | Get department complaints |
| GET    | /api/complaint                  | ADMIN/STAFF  | Get all with optional filters |
| PATCH  | /api/complaint/{id}/status      | STAFF/ADMIN  | Update status (supports `file` upload) |
| PATCH  | /api/complaint/{id}/assign      | ADMIN        | Assign dept/staff |
| GET    | /api/complaint/analytics        | ADMIN/STAFF  | Get analytics & repetition stats |
| DELETE | /api/complaint/{id}             | ADMIN        | Delete a complaint |
| GET    | /api/admin/users                | ADMIN        | List users |
| POST   | /api/admin/users                | ADMIN        | Create user |
| PATCH  | /api/admin/users/{id}/role      | ADMIN        | Update user role |
| PATCH  | /api/admin/users/{id}/department| ADMIN        | Update user department |
| GET    | /api/admin/staff                | ADMIN        | Get all staff |
| POST   | /api/iot/complaint              | Public (IoT) | Create IoT complaint |
| GET    | /api/iot/ping                   | Public       | Health check for IoT |
