# FinTerminal — Full-Stack Expense Tracker

> A production-grade personal finance OS with Node.js/Express backend, MongoDB database, and JWT authentication.

---

## 🏗 Project Structure

```
finterminal/
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema (bcrypt password hashing)
│   │   ├── Transaction.js   # Transaction schema with indexes
│   │   └── Budget.js        # Budget schema with upsert
│   ├── routes/
│   │   ├── auth.js          # Register, login, profile, change-password
│   │   ├── transactions.js  # CRUD + bulk delete + pagination + filters
│   │   ├── budgets.js       # Budget CRUD with spent calculation
│   │   └── analytics.js     # Summary, by-category, trend, top-expenses
│   ├── middleware/
│   │   └── auth.js          # JWT protect middleware
│   ├── server.js            # Express app + MongoDB connection
│   ├── package.json
│   └── .env.example
└── frontend/
    └── index.html           # Complete single-file SPA (auth + app)
```

---

## ⚡ Quick Start (Local)

### 1. Prerequisites

- Node.js v18+ 
- MongoDB (local or Atlas free tier)
- npm

### 2. Backend Setup

```bash
cd backend
npm install

# Copy and configure env
cp .env.example .env
# Edit .env:
#   MONGODB_URI=mongodb://localhost:27017/finterminal
#   JWT_SECRET=your_very_long_random_secret_key_here

npm run dev    # Development with hot reload
# OR
npm start      # Production
```

Backend runs at: `http://localhost:5000`

### 3. Frontend Setup

Open `frontend/index.html` directly in a browser, OR serve via any static server:

```bash
# Option A: Python
cd frontend && python3 -m http.server 3000

# Option B: Node
npx serve frontend -p 3000

# Option C: VS Code Live Server extension
```

Frontend at: `http://localhost:3000`

> **Note**: The frontend expects the API at `http://localhost:5000`. To change this, set `window.API_BASE_URL` before the script in index.html, or update the `API` const in the JS.

---

## 🚀 Deployment

### Option A: Railway (Recommended — Free tier available)

**Backend:**
1. Push your code to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Select `backend/` as root directory
4. Add environment variables:
   ```
   MONGODB_URI=mongodb+srv://...  (get from MongoDB Atlas)
   JWT_SECRET=your_secret_here
   NODE_ENV=production
   FRONTEND_URL=https://your-frontend.vercel.app
   ```
5. Railway auto-detects Node.js and runs `npm start`

**Frontend (on Vercel):**
1. Push `frontend/` to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project → Import repo
3. Set output directory to `frontend`
4. In `frontend/index.html`, update the API constant:
   ```js
   const API = 'https://your-railway-backend.railway.app/api';
   ```

---

### Option B: Render (Free tier)

**Backend:**
1. [render.com](https://render.com) → New Web Service → Connect GitHub
2. Build command: `cd backend && npm install`
3. Start command: `cd backend && npm start`
4. Add env vars as above

**Frontend:**
1. New Static Site → Connect GitHub
2. Publish directory: `frontend`

---

### Option C: VPS / DigitalOcean Droplet

```bash
# On server (Ubuntu)
git clone your-repo
cd finterminal/backend
npm install
cp .env.example .env && nano .env

# Install PM2 for process management
npm install -g pm2
pm2 start server.js --name finterminal-api
pm2 startup && pm2 save

# Install Nginx
sudo apt install nginx
sudo nano /etc/nginx/sites-available/finterminal
```

Nginx config:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    # API
    location /api/ {
        proxy_pass http://localhost:5000/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Frontend
    location / {
        root /var/www/finterminal/frontend;
        try_files $uri $uri/ /index.html;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/finterminal /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# SSL with Certbot
sudo certbot --nginx -d your-domain.com
```

---

### Option D: MongoDB Atlas Setup

1. Go to [mongodb.com/atlas](https://mongodb.com/atlas) → Free tier (M0)
2. Create cluster → Get connection string
3. Whitelist `0.0.0.0/0` (or specific IPs) in Network Access
4. Create database user
5. Connection string: `mongodb+srv://username:password@cluster.mongodb.net/finterminal`

---

## 📡 API Reference

### Auth
| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | `{name, email, password, currency}` | Create account |
| POST | `/api/auth/login` | `{email, password}` | Login → JWT |
| GET | `/api/auth/me` | — | Get current user |
| PATCH | `/api/auth/profile` | `{name, currency, monthlyBudget}` | Update profile |
| PATCH | `/api/auth/change-password` | `{currentPassword, newPassword}` | Change password |

### Transactions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/transactions?type=&category=&startDate=&endDate=&page=&limit=` | List with filters |
| POST | `/api/transactions` | Create transaction |
| GET | `/api/transactions/:id` | Get single |
| PATCH | `/api/transactions/:id` | Update |
| DELETE | `/api/transactions/:id` | Delete single |
| DELETE | `/api/transactions` | Bulk delete `{ids:[...]}` |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics/summary?month=&year=` | Income/expense totals |
| GET | `/api/analytics/by-category?type=&month=&year=` | Breakdown by category |
| GET | `/api/analytics/trend?months=6` | Monthly trend data |
| GET | `/api/analytics/top-expenses?limit=5&month=&year=` | Top expenses |

### Budgets
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/budgets?month=&year=` | Get budgets with spent |
| POST | `/api/budgets` | Create/update budget |
| DELETE | `/api/budgets/:id` | Delete budget |

---

## 🔧 Features

### Completed ✅
- [x] JWT Authentication (register, login, profile)
- [x] Transaction CRUD with pagination & filters
- [x] Income/Expense categorization
- [x] Dashboard with stats & charts
- [x] Analytics page (category breakdown, trend, top expenses)
- [x] Budget management with alerts
- [x] CSV export
- [x] Multi-currency support (INR, USD, EUR, GBP, JPY, AUD)
- [x] Rate limiting & security headers
- [x] Responsive design

### Future Enhancements 🔜
- [ ] Recurring transactions (auto-create daily/weekly/monthly)
- [ ] PDF export (use jsPDF)
- [ ] Email notifications (budget alerts)
- [ ] Google OAuth login
- [ ] Mobile PWA (add manifest.json + service worker)
- [ ] Dark/Light theme toggle
- [ ] Multiple accounts per user
- [ ] Bank statement import (CSV parser)

---

## 🔐 Security

- Passwords hashed with **bcrypt** (12 rounds)
- JWT tokens with configurable expiry
- **Helmet.js** security headers
- **Rate limiting** on all routes (stricter on auth)
- CORS restricted to frontend origin
- Input validation on all models
- All DB queries scoped to `req.user._id`

---

## 📝 Environment Variables

| Variable | Default | Required |
|----------|---------|----------|
| `PORT` | 5000 | No |
| `MONGODB_URI` | — | **Yes** |
| `JWT_SECRET` | — | **Yes** |
| `JWT_EXPIRES_IN` | 7d | No |
| `NODE_ENV` | development | No |
| `FRONTEND_URL` | http://localhost:3000 | No |

---

*Built with Express, MongoDB, Mongoose, Chart.js, JetBrains Mono*
