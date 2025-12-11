# Migration Guide: Supabase to Node.js Backend

This guide will help you complete the migration from Supabase to a custom Node.js backend.

## ✅ What Has Been Completed

1. **Node.js/Express Server** - Fully configured TypeScript server
2. **PostgreSQL Database Schema** - All tables recreated with proper structure
3. **JWT Authentication** - Secure token-based auth system
4. **REST API Endpoints** - Complete CMS API with CRUD operations
5. **File Upload System** - Multer-based image upload functionality
6. **Frontend API Client** - New API client replacing Supabase client
7. **Updated Auth Context** - Uses new Node.js auth system

## 🚀 Setup Instructions

### 1. Install PostgreSQL

You need a PostgreSQL database. Choose one option:

**Option A: Local Installation**
- Install PostgreSQL from https://www.postgresql.org/download/
- Create a database: `createdb lakshya_db`

**Option B: Cloud Database (Recommended)**
- Use services like:
  - Neon (https://neon.tech) - Free tier available
  - Supabase PostgreSQL (without their auth/storage)
  - Railway (https://railway.app)
  - Render (https://render.com)

### 2. Configure Environment Variables

**Backend (`/server/.env`):**
```env
PORT=3000
NODE_ENV=development
DATABASE_URL=postgresql://username:password@localhost:5432/lakshya_db
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
UPLOAD_DIR=./uploads
```

**Frontend (`/.env`):**
```env
VITE_API_URL=http://localhost:3000/api
```

### 3. Install Dependencies

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies (if needed)
cd ..
npm install
```

### 4. Run Database Migrations

```bash
cd server
npm run migrate
```

This will create all necessary tables in your PostgreSQL database.

### 5. Create Admin User

You'll need to create an admin user to access the CMS. You can do this by:

**Option A: Using a REST client (Postman/Thunder Client)**
```
POST http://localhost:3000/api/auth/register
Content-Type: application/json

{
  "email": "admin@lakshya.com",
  "password": "your-secure-password",
  "role": "admin"
}
```

**Option B: Direct SQL**
```sql
-- Hash your password first using bcrypt (cost 10)
INSERT INTO users (email, password_hash, role)
VALUES ('admin@lakshya.com', '$2a$10$YourHashedPasswordHere', 'admin');
```

### 6. Start the Servers

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

## 📝 API Documentation

### Authentication Endpoints

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user (requires auth)

### CMS Endpoints (Admin Only)

All CMS endpoints require authentication and admin role.

**Hero Section:**
- `GET /api/cms/hero` - Get hero section
- `PUT /api/cms/hero` - Update hero section

**Core Values:**
- `GET /api/cms/core-values` - List all
- `POST /api/cms/core-values` - Create
- `PUT /api/cms/core-values/:id` - Update
- `DELETE /api/cms/core-values/:id` - Delete

**Leaders:**
- `GET /api/cms/leaders` - List all
- `POST /api/cms/leaders` - Create
- `PUT /api/cms/leaders/:id` - Update
- `DELETE /api/cms/leaders/:id` - Delete

**Jobs:**
- `GET /api/cms/jobs` - List active jobs
- `POST /api/cms/jobs` - Create
- `PUT /api/cms/jobs/:id` - Update
- `DELETE /api/cms/jobs/:id` - Delete

**Life at Lakshya:**
- `GET /api/cms/life-at-lakshya` - List all
- `POST /api/cms/life-at-lakshya` - Create
- `PUT /api/cms/life-at-lakshya/:id` - Update
- `DELETE /api/cms/life-at-lakshya/:id` - Delete

**Glimpse of Lakshya:**
- `GET /api/cms/glimpse` - List all
- `POST /api/cms/glimpse` - Create
- `PUT /api/cms/glimpse/:id` - Update
- `DELETE /api/cms/glimpse/:id` - Delete

**Perks & Benefits:**
- `GET /api/cms/perks` - List all
- `POST /api/cms/perks` - Create
- `PUT /api/cms/perks/:id` - Update
- `DELETE /api/cms/perks/:id` - Delete

**What Makes Us Different:**
- `GET /api/cms/what-makes-different` - List all
- `POST /api/cms/what-makes-different` - Create
- `PUT /api/cms/what-makes-different/:id` - Update
- `DELETE /api/cms/what-makes-different/:id` - Delete

**News & Updates:**
- `GET /api/cms/news` - List published news
- `POST /api/cms/news` - Create
- `PUT /api/cms/news/:id` - Update
- `DELETE /api/cms/news/:id` - Delete

**Contact:**
- `POST /api/cms/contact` - Submit contact form
- `GET /api/cms/contact` - Get all submissions (admin)

**File Upload:**
- `POST /api/upload` - Upload image (admin, multipart/form-data)

## 🔧 Next Steps

### Required Updates to Frontend Components

The frontend components still need to be updated to use the new API client. Each component that previously used Supabase needs to:

1. Import `api` from `../lib/api` instead of `supabase`
2. Replace Supabase queries with API calls
3. Update data structure references (e.g., change from Supabase storage URLs to `/uploads/` paths)

### Components to Update:

- All admin editor components in `/src/components/admin/`
- Public-facing components that fetch data
- Form submission handlers

### Example Migration:

**Before (Supabase):**
```typescript
const { data } = await supabase.from('core_values').select('*');
```

**After (Node.js API):**
```typescript
const data = await api.cms.getCoreValues();
```

## 🗑️ Cleanup

Once everything is working, you can remove:

1. Supabase dependencies from `package.json`:
   - `@supabase/supabase-js`

2. Supabase-related files:
   - `/src/lib/supabase.ts`
   - `/supabase/migrations/`

3. Supabase environment variables from `.env`

## 📊 Database Schema

The database includes these tables:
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

## 🔒 Security Notes

1. Change the `JWT_SECRET` to a strong, random string in production
2. Use HTTPS in production
3. Set appropriate CORS origins in production
4. Consider rate limiting for API endpoints
5. Use environment-specific database credentials
6. Never commit `.env` files to version control

## 🐛 Troubleshooting

**Database Connection Error:**
- Verify PostgreSQL is running
- Check DATABASE_URL format
- Ensure database exists

**Authentication Issues:**
- Verify JWT_SECRET is set
- Check token is being sent in Authorization header
- Ensure admin user exists with correct role

**File Upload Issues:**
- Check UPLOAD_DIR permissions
- Verify multer middleware is working
- Ensure file size is under 5MB limit

## 📞 Support

If you encounter issues:
1. Check server logs in terminal
2. Check browser console for errors
3. Verify all environment variables are set
4. Ensure database migrations ran successfully
