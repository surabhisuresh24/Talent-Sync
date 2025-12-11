# Lakshya Career Page - Node.js Backend Migration

This project has been migrated from Supabase to a custom Node.js backend with PostgreSQL.

## 📁 Project Structure

```
project/
├── server/                 # Node.js backend
│   ├── src/
│   │   ├── config/        # Database configuration
│   │   ├── controllers/   # API controllers
│   │   ├── middleware/    # Auth & upload middleware
│   │   ├── routes/        # API routes
│   │   ├── migrations/    # Database schema
│   │   └── index.ts       # Server entry point
│   ├── .env              # Backend environment variables
│   └── package.json      # Backend dependencies
│
├── src/                   # React frontend
│   ├── components/       # UI components
│   ├── lib/             # API client & utilities
│   ├── contexts/        # Auth context
│   └── pages/           # Page components
│
└── MIGRATION_GUIDE.md   # Detailed setup guide
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL database (local or cloud)
- npm or yarn

### 1. Setup Database

Get a PostgreSQL database URL from:
- Local PostgreSQL installation
- Neon (https://neon.tech) - Recommended
- Railway (https://railway.app)
- Supabase PostgreSQL (just the database)
- Render (https://render.com)

### 2. Configure Environment

**Backend (`/server/.env`):**
```env
PORT=3000
NODE_ENV=development
DATABASE_URL=postgresql://username:password@host:5432/database
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
UPLOAD_DIR=./uploads
```

**Frontend (`/.env`):**
```env
VITE_API_URL=http://localhost:3000/api
```

### 3. Install & Run

```bash
# Install backend dependencies
cd server
npm install

# Run database migrations
npm run migrate

# Start backend server
npm run dev
# Server runs on http://localhost:3000

# In a new terminal - Install frontend dependencies
cd ..
npm install

# Start frontend
npm run dev
# Frontend runs on http://localhost:5173
```

### 4. Create Admin User

Use a REST client (Postman/Thunder Client) or curl:

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@lakshya.com",
    "password": "your-secure-password",
    "role": "admin"
  }'
```

Then login at: http://localhost:5173/admin/login

## 📚 API Documentation

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### CMS (Admin only)
- Hero Section: `GET, PUT /api/cms/hero`
- Core Values: `GET, POST, PUT, DELETE /api/cms/core-values/:id?`
- Leaders: `GET, POST, PUT, DELETE /api/cms/leaders/:id?`
- Jobs: `GET, POST, PUT, DELETE /api/cms/jobs/:id?`
- Life at Lakshya: `GET, POST, PUT, DELETE /api/cms/life-at-lakshya/:id?`
- Glimpse: `GET, POST, PUT, DELETE /api/cms/glimpse/:id?`
- Perks: `GET, POST, PUT, DELETE /api/cms/perks/:id?`
- What Makes Different: `GET, POST, PUT, DELETE /api/cms/what-makes-different/:id?`
- News: `GET, POST, PUT, DELETE /api/cms/news/:id?`
- Contact: `POST /api/cms/contact`, `GET /api/cms/contact` (admin)

### File Upload
- `POST /api/upload` - Upload image (admin, multipart/form-data)

## ✅ Migration Completed

- ✅ Node.js/Express TypeScript server
- ✅ PostgreSQL database schema with proper indexes
- ✅ JWT-based authentication system
- ✅ Complete REST API with CRUD operations
- ✅ File upload system with Multer
- ✅ Frontend API client (replaced Supabase client)
- ✅ Updated Auth context for JWT tokens
- ✅ Core admin components updated
- ✅ Supabase dependencies removed

## ⚠️ Remaining Work

Some admin editor components still reference the old Supabase client. These need to be updated to use the new `api` client from `/src/lib/api.ts`.

Example migration pattern:
```typescript
// OLD (Supabase)
import { supabase } from '../../lib/supabase';
const { data } = await supabase.from('table').select('*');

// NEW (Node.js API)
import { api } from '../../lib/api';
const data = await api.cms.getTableName();
```

Updated components:
- ✅ CoreValuesEditor.tsx
- ✅ JobsEditor.tsx
- ✅ ImageUpload.tsx
- ✅ AuthContext.tsx

Components needing update (follow the same pattern):
- LeadersEditor.tsx
- LifeAtLakshyaEditor.tsx
- GlimpseEditor.tsx
- PerksEditor.tsx
- WhatMakesDifferentEditor.tsx
- WhatsNewEditor.tsx
- HeroEditor.tsx
- ContactEditor.tsx
- FooterEditor.tsx
- SiteSettingsEditor.tsx

## 🔒 Security

- Change JWT_SECRET in production
- Use HTTPS in production
- Set proper CORS origins
- Use strong passwords
- Keep DATABASE_URL secret
- Consider rate limiting
- Never commit .env files

## 📖 Documentation

See `MIGRATION_GUIDE.md` for complete setup instructions and troubleshooting.

## 🛠️ Tech Stack

**Backend:**
- Node.js + Express
- TypeScript
- PostgreSQL + node-postgres
- JWT (jsonwebtoken + bcryptjs)
- Multer (file uploads)

**Frontend:**
- React 18
- TypeScript
- Tailwind CSS
- Vite
- Lucide React (icons)

## 📝 Notes

- All uploaded files are stored in `/server/uploads/`
- Database migrations are in `/server/src/migrations/`
- API client is in `/src/lib/api.ts`
- Auth is handled via JWT tokens in localStorage

## 🐛 Troubleshooting

**Database connection error:**
- Verify PostgreSQL is running
- Check DATABASE_URL format
- Ensure database exists

**Auth not working:**
- Verify JWT_SECRET is set
- Check token in localStorage
- Ensure admin user exists

**File upload issues:**
- Check uploads directory permissions
- Verify file size under 5MB
- Check CORS settings

For more help, see MIGRATION_GUIDE.md
