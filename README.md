# 📚 E-Study Zone — Full-Stack MERN App

> A platform connecting **Learners** with expert **Trainers** for knowledge sharing.

---

## 🚀 Quick Start (Localhost)

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- npm or yarn

---

### 1. Clone & Install

```bash
git clone https://github.com/your-username/estudyzone.git
cd estudyzone
npm run install-all
```

---

### 2. Configure Environment

**Server** — edit `server/.env`:
```env
MONGO_URI=mongodb://localhost:27017/estudyzone
JWT_SECRET=your_secret_key_here
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

> 💡 For MongoDB Atlas, replace MONGO_URI with your Atlas connection string.

**Client** — edit `client/.env`:
```env
REACT_APP_API_URL=http://localhost:5000
```

> In development the React proxy handles this — only needed for production.

---

### 3. Seed Admin Account

Start the server once, then run:
```bash
curl -X POST http://localhost:5000/api/admin/seed
```

Or visit: `http://localhost:5000/api/admin/seed` in browser (POST via Postman).

**Default Admin Login:**
- Email: `admin@estudyzone.com`
- Password: `Admin@123`

---

### 4. Run Development Servers

```bash
# Run both frontend + backend together
npm run dev

# Or separately:
npm run server   # Backend on http://localhost:5000
npm run client   # Frontend on http://localhost:3000
```

---

## 📁 Project Structure

```
estudyzone/
├── client/                  # React frontend
│   ├── public/
│   └── src/
│       ├── components/      # Sidebar, Header, ProtectedRoute
│       ├── context/         # AuthContext (global user state)
│       ├── pages/           # All page components
│       └── utils/           # Axios API instance
├── server/                  # Node.js + Express backend
│   ├── config/              # MongoDB connection
│   ├── middleware/          # JWT auth middleware
│   ├── models/              # Mongoose schemas
│   └── routes/              # API route handlers
├── package.json             # Root scripts (concurrently)
├── vercel.json              # Vercel frontend config
├── render.yaml              # Render backend config
└── README.md
```

---

## 🌐 Deploy to Production

### Option A: Vercel (Frontend) + Render (Backend)

#### Step 1: Deploy Backend to Render

1. Push project to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repo
4. Settings:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Add Environment Variables in Render Dashboard:
   - `MONGO_URI` → Your MongoDB Atlas URI
   - `JWT_SECRET` → A strong random secret
   - `CLIENT_URL` → Your Vercel URL (after deploy)
   - `NODE_ENV` → `production`
6. Copy your Render URL (e.g. `https://estudyzone-api.onrender.com`)

#### Step 2: Deploy Frontend to Vercel

1. Go to [vercel.com](https://vercel.com) → New Project
2. Connect your GitHub repo
3. Settings:
   - **Root Directory:** `client`
   - **Build Command:** `npm run build`
   - **Output Directory:** `build`
4. Add Environment Variable:
   - `REACT_APP_API_URL` → Your Render backend URL
5. Deploy!

#### Step 3: Update CORS

In Render dashboard, update `CLIENT_URL` to your Vercel URL.

---

### Option B: GitHub Pages (Frontend only)

Not recommended — requires a separate backend host.

---

## 🗺️ API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |
| GET | `/api/users/trainers` | Search trainers |
| POST | `/api/users/request/:id` | Send connection request |
| POST | `/api/users/accept/:id` | Accept request |
| GET | `/api/queries/my` | My queries |
| POST | `/api/queries` | Create query |
| PUT | `/api/queries/:id/answer` | Answer query |
| GET | `/api/materials` | Public library |
| POST | `/api/materials` | Upload material |
| POST | `/api/suggestions` | Send suggestion |
| GET | `/api/admin/stats` | Admin stats |
| GET | `/api/admin/users` | All users |
| GET | `/api/health` | Server health check |

---

## 👥 User Roles

| Role | Capabilities |
|------|-------------|
| **Learner** | Browse trainers, send connection requests, ask queries, download materials |
| **Trainer** | Accept/reject requests, answer queries, upload study materials |
| **Admin** | Full access — view/delete all users, queries, materials, suggestions |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Axios |
| Styling | Custom CSS with CSS Variables |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) + bcryptjs |
| Dev Tools | Concurrently, Nodemon |

---

## 🐛 Troubleshooting

**MongoDB connection failed:**
- Local: Make sure `mongod` is running — `sudo service mongod start`
- Atlas: Check your IP whitelist at cloud.mongodb.com → Network Access

**CORS error in production:**
- Make sure `CLIENT_URL` in Render env vars matches your exact Vercel URL

**Port already in use:**
```bash
kill -9 $(lsof -ti:5000)  # Kill backend port
kill -9 $(lsof -ti:3000)  # Kill frontend port
```

**Build fails on Vercel:**
- Ensure `REACT_APP_API_URL` is set in Vercel Environment Variables
- Check that `client/` is set as root directory

---

## 📄 License

MIT © E-Study Zone
