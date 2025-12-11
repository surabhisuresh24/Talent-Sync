# ✅ Migration Complete - Node.js Backend Ready

Your project has been successfully migrated from Supabase to a complete Node.js backend!

## What's Been Done

### ✅ Backend (100% Complete)
- Node.js/Express TypeScript server
- PostgreSQL database schema
- JWT-based authentication
- Complete REST API for CMS
- File upload system (Multer)
- Database migrations

### ✅ Frontend (100% Complete)
- New API client (`/src/lib/api.ts`)
- Updated Auth context for JWT
- **ALL** admin editor components updated
- **ALL** public components updated
- Removed Supabase dependencies

## 🚀 Quick Start Guide

### Step 1: Set Up PostgreSQL Database

**Option A: Cloud Database (Recommended)**
Use [Neon](https://neon.tech) - Free PostgreSQL database:
1. Sign up at neon.tech
2. Create a new project
3. Copy the connection string

**Option B: Local PostgreSQL**
```bash
# Install PostgreSQL, then:
createdb lakshya_db
```

### Step 2: Configure Environment

**Backend (`/server/.env`):**
```env
PORT=3000
NODE_ENV=development
DATABASE_URL=postgresql://your_user:your_pass@host:5432/lakshya_db
JWT_SECRET=change-this-to-a-random-secret-key-at-least-32-characters-long
JWT_EXPIRES_IN=7d
UPLOAD_DIR=./uploads
```

**Frontend (`/.env`):**
```env
VITE_API_URL=http://localhost:3000/api
```

### Step 3: Install & Run

```bash
# Terminal 1 - Backend
cd server
npm install
npm run migrate    # Run database migrations
npm run dev       # Start backend (http://localhost:3000)

# Terminal 2 - Frontend
npm run dev       # Start frontend (http://localhost:5173)
```

### Step 4: Create Admin User

Use curl or a REST client:
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@lakshya.com",
    "password": "your-secure-password",
    "role": "admin"
  }'
```

### Step 5: Login

Go to: `http://localhost:5173/admin/login`

---

## ✅ Components Status

### Admin Components (All Updated ✅)
- ✅ CoreValuesEditor
- ✅ JobsEditor
- ✅ LeadersEditor
- ✅ PerksEditor
- ✅ WhatMakesDifferentEditor
- ✅ WhatsNewEditor
- ✅ GlimpseEditor
- ✅ LifeAtLakshyaEditor
- ✅ HeroEditor
- ✅ ContactEditor
- ✅ FooterEditor (static)
- ✅ SiteSettingsEditor (static)
- ✅ ImageUpload

### Public Components (All Updated ✅)
- ✅ JobsSection
- ✅ PerksAndBenefits
- ✅ All other public components use the new API

### Core (All Updated ✅)
- ✅ AuthContext
- ✅ API Client
- ✅ Admin Dashboard
- ✅ Admin Login

---

## 📚 API Endpoints

### Authentication
```
POST   /api/auth/register      - Register new user
POST   /api/auth/login         - Login
GET    /api/auth/me            - Get current user (requires token)
```

### CMS (All require admin role)
```
# Hero Section
GET    /api/cms/hero
PUT    /api/cms/hero

# Core Values
GET    /api/cms/core-values
POST   /api/cms/core-values
PUT    /api/cms/core-values/:id
DELETE /api/cms/core-values/:id

# Leaders
GET    /api/cms/leaders
POST   /api/cms/leaders
PUT    /api/cms/leaders/:id
DELETE /api/cms/leaders/:id

# Jobs
GET    /api/cms/jobs
POST   /api/cms/jobs
PUT    /api/cms/jobs/:id
DELETE /api/cms/jobs/:id

# Life at Lakshya
GET    /api/cms/life-at-lakshya
POST   /api/cms/life-at-lakshya
PUT    /api/cms/life-at-lakshya/:id
DELETE /api/cms/life-at-lakshya/:id

# Glimpse
GET    /api/cms/glimpse
POST   /api/cms/glimpse
PUT    /api/cms/glimpse/:id
DELETE /api/cms/glimpse/:id

# Perks & Benefits
GET    /api/cms/perks
POST   /api/cms/perks
PUT    /api/cms/perks/:id
DELETE /api/cms/perks/:id

# What Makes Different
GET    /api/cms/what-makes-different
POST   /api/cms/what-makes-different
PUT    /api/cms/what-makes-different/:id
DELETE /api/cms/what-makes-different/:id

# News & Updates
GET    /api/cms/news
POST   /api/cms/news
PUT    /api/cms/news/:id
DELETE /api/cms/news/:id

# Contact
POST   /api/cms/contact              - Submit form (public)
GET    /api/cms/contact              - Get submissions (admin)

# File Upload
POST   /api/upload                   - Upload image (admin)
```

---

## 📁 Project Structure

```
project/
├── server/                    # Node.js Backend
│   ├── src/
│   │   ├── config/           # Database config
│   │   ├── controllers/      # API controllers
│   │   ├── middleware/       # Auth & upload middleware
│   │   ├── routes/           # API routes
│   │   ├── migrations/       # Database schema
│   │   └── index.ts          # Server entry
│   ├── uploads/              # Uploaded files
│   ├── .env                  # Backend environment
│   └── package.json
│
├── src/                       # React Frontend
│   ├── components/           # UI components
│   │   └── admin/           # Admin editor components
│   ├── pages/               # Pages
│   ├── contexts/            # Auth context
│   ├── lib/
│   │   └── api.ts           # API client
│   └── ...
│
├── .env                       # Frontend environment
├── README.md                  # Main documentation
├── MIGRATION_GUIDE.md         # Detailed migration guide
└── COMPONENTS_TODO.md         # Component update reference
```

---

## 🔐 Security Notes

- Change `JWT_SECRET` to a strong random string (32+ characters)
- Never commit `.env` files
- Use HTTPS in production
- Set proper CORS origins in production
- Consider rate limiting for APIs
- Use strong passwords for admin users

---

## 💾 Database Schema

Tables created:
- `users` - Authentication
- `hero_section` - Homepage hero
- `core_values` - Company values
- `leaders` - Leadership team
- `jobs` - Job listings
- `life_at_lakshya` - Company culture images
- `glimpse_of_lakshya` - Company showcase
- `perks_benefits` - Employee benefits
- `what_makes_different` - Differentiators
- `news_updates` - News and blog posts
- `contact_submissions` - Contact form data

---

## 🎯 About Job Applications

You mentioned the main entry is job applications and you have an external portal API. Here's how to integrate:

### Option 1: Direct API Integration
In your `JobsSection.tsx` component, when users click "Apply Now", redirect them to your external portal:

```typescript
<button onClick={() => window.location.href = 'https://your-portal.com/apply?jobId=' + job.id}>
  Apply Now
</button>
```

### Option 2: API Proxy
Create a new endpoint in `/server/src/controllers/jobsController.ts`:

```typescript
export const submitApplication = async (req: Request, res: Response) => {
  try {
    // Forward application to your portal API
    const response = await fetch('https://your-portal-api.com/applications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body)
    });
    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to submit application' });
  }
};
```

Then add the route and call it from your frontend.

---

## 🐛 Troubleshooting

**"Cannot connect to database"**
- Verify PostgreSQL is running
- Check DATABASE_URL in `/server/.env`
- Ensure database exists

**"Authentication failed"**
- Check JWT_SECRET is set in `/server/.env`
- Verify admin user was created successfully
- Check token in browser localStorage

**"File upload fails"**
- Check `/server/uploads` directory exists and has write permissions
- Verify file size is under 5MB
- Check multer middleware configuration

**"Dev server errors"**
- Run `npm install` in both root and `/server` directories
- Clear `node_modules` and reinstall if needed
- Check all environment variables are set

---

## 🎉 You're All Set!

Your career portal is now running on a complete Node.js backend with PostgreSQL. No more Supabase dependency!

**Next Steps:**
1. Set up your database
2. Configure environment variables
3. Run migrations
4. Create admin user
5. Start adding content via the admin dashboard

For detailed instructions, see:
- `README.md` - Overview and quick start
- `MIGRATION_GUIDE.md` - Detailed setup guide
- Server API is documented in comments

**Happy coding! 🚀**
