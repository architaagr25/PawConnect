# 🐾 PawConnect

> A full-stack platform connecting citizens who spot stray animals, volunteers who rescue them, and families who want to adopt — all in real time.


---

## What is PawConnect?

PawConnect is a community-driven rescue and adoption platform built to give every stray animal a second chance. Citizens report strays with a photo and live location, volunteers coordinate rescues through real-time chat, and adopters can browse rescued animals and apply to give them a forever home — with the entire lifecycle tracked transparently.

---

## Features

**For Citizens**
- Report stray animals with photo upload (Cloudinary) and interactive map pin (Leaflet + Nominatim)
- Track your report through live status updates: Pending → Assigned → Rescued
- View the full rescue timeline and treatment details

**For Volunteers**
- Browse available rescue cases on a dynamic dashboard
- Filter cases by proximity using GPS or manual location search (Haversine distance sorting)
- Take lead on a rescue or join as support (up to 5 per case)
- Real-time team chat per rescue case (Socket.IO)
- Log treatment details and mark cases with a final outcome: Rescued / Sent to NGO / Put for Adoption
- Chat directly with adoption applicants

**For Adopters**
- Browse animals ready for adoption
- Submit adoption applications with detailed forms
- Track application status (Pending / Approved / Rejected)
- Real-time chat with the assigned volunteer
- Confirm receipt to mark adoption complete

**For Admins**
- Full dashboard with live stats, monthly charts (Chart.js), and animal category breakdown
- Manage all reports, volunteers (block/unblock), and adoption applications
- Real-time notifications for new reports, applications, and user registrations
- Global search across reports, volunteers, and adopters
- Configurable platform settings (maintenance mode, feature flags, adoption messages)
- Read-only chat monitoring for all active rescue cases

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, React Router v7, Tailwind CSS |
| Animations | GSAP |
| Maps | React Leaflet, Leaflet.js, OpenStreetMap / Nominatim |
| Real-time | Socket.IO (client + server) |
| Charts | Chart.js, react-chartjs-2 |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Auth | JWT (jsonwebtoken), bcryptjs |
| Image Storage | Cloudinary (multer-storage-cloudinary) |
| Private Uploads | Multer (local disk storage) |

```
##  Project Structure

pawconnect/
├── frontend/          # React app
│   └── src/
│       ├── pages/     # Dashboard pages per role (Citizen, Volunteer, Adopter, Admin)
│       ├── components/# Modals, maps, charts, nav, toasts, etc.
│       ├── hooks/     # useAdminData
│       └── utils/     # Auth, API helpers, enrichReport
└── backend/
├── controllers/   # Business logic (reports, adoption, volunteers, admin)
├── models/        # Mongoose schemas (User, Report, Chat, AdoptionApplication, Settings)
├── routes/        # Express routers
└── middleware/    # JWT auth, role guard, Cloudinary/Multer upload
```
## Getting Started

### Prerequisites
- Node.js ≥ 18
- MongoDB URI
- Cloudinary account

### Installation

```bash
# Clone the repo
git clone https://github.com/your-username/pawconnect.git
cd pawconnect

# Install root dependencies
npm install

# Install frontend dependencies
cd frontend && npm install && cd ..

# Install backend dependencies
cd backend && npm install && cd ..
```

### Environment Variables

Create `backend/.env`:

```env
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
PORT=5000
```

### Run

```bash
# Run both frontend and backend concurrently
npm run dev
```

Frontend runs on `http://localhost:3000`, backend on `http://localhost:5000`.

### Create Admin User

```bash
cd backend
node scripts/createAdmin.js
```

---

## Role Flow
Sign Up → Choose Role → Dashboard  
Citizen   → Report stray → Track rescue timeline  
Volunteer → Accept case → Rescue → Log outcome  
Adopter   → Browse animals → Apply → Chat → Confirm adoption  
Admin     → Monitor everything → Manage platform  

---

## Contributors
- Archita  
- Anishka  

---
