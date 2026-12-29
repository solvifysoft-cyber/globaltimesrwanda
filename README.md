# Global Times Rwanda

A trilingual (EN/RW/FR) news website for Rwanda built with NestJS + React.

## Tech Stack

- **Backend**: NestJS, Prisma ORM, MySQL
- **Frontend**: React, Vite, TailwindCSS, React Router
- **Server**: Nginx, PM2, Node.js 18+

---

## 🚀 VPS Deployment Guide

### 1. Clone the repository

```bash
git clone https://github.com/elysee12/globaltimes-rwanda.git
cd globaltimes-rwanda
```

### 2. Configure Backend Environment

```bash
cd backend
cp .env.production .env
nano .env
```

Update these values in `.env`:
```env
DATABASE_URL="mysql://your_db_user:your_db_password@127.0.0.1:3306/global_times_rwanda"
JWT_SECRET="your-long-random-secret-key"
PORT=6000
FRONTEND_URL="https://globaltimesrwanda.com,https://www.globaltimesrwanda.com"
BACKEND_URL="https://globaltimesrwanda.com"
SITE_NAME="Global Times Rwanda"
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your@gmail.com
EMAIL_PASS=your-app-password
CONTACT_TO_EMAIL=your@gmail.com
```

### 3. Configure Frontend Environment

```bash
cd ../frontend
nano .env.production
```

```env
VITE_API_URL=https://globaltimesrwanda.com
```

### 4. Install dependencies & build Backend

```bash
cd backend
npm install --legacy-peer-deps
npx prisma migrate deploy
npx prisma generate
npm run build
```

### 5. Install dependencies & build Frontend

```bash
cd ../frontend
npm install --legacy-peer-deps
npm run build
```

### 6. Start Backend with PM2

```bash
cd ../backend
pm2 start dist/src/main.js --name globaltimes-backend --cwd /var/www/apps/globaltimesrwanda/backend
pm2 save
pm2 startup
```

### 7. Configure Nginx

```bash
sudo nano /etc/nginx/sites-available/globaltimesrwanda.com
```

Paste the contents of `nginx-globaltimesrwanda.com` from this repo.

```bash
sudo ln -sf /etc/nginx/sites-available/globaltimesrwanda.com /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 8. SSL Certificate (Let's Encrypt)

```bash
sudo certbot --nginx -d globaltimesrwanda.com -d www.globaltimesrwanda.com
```

---

## 🔄 Update Deployment (pull latest changes)

```bash
cd /path/to/globaltimes-rwanda

# Pull latest code
git pull origin main

# Backend
cd backend
npm install --legacy-peer-deps
npx prisma migrate deploy
npx prisma generate
npm run build
pm2 restart globaltimes-backend

# Frontend
cd ../frontend
npm install --legacy-peer-deps
npm run build

# Reload Nginx if config changed
sudo nginx -t && sudo systemctl reload nginx
```

---

## 📁 Project Structure

```
globaltimes-rwanda/
├── backend/               # NestJS API server
│   ├── src/
│   │   ├── auth/          # JWT authentication
│   │   ├── news/          # News articles + related articles
│   │   ├── comments/      # Reader comments
│   │   ├── announcements/ # Announcements
│   │   ├── social-preview/# Open Graph meta tags for sharing
│   │   └── ...
│   ├── prisma/            # Database schema + migrations
│   └── uploads/           # Uploaded media files (not in git)
├── frontend/              # React SPA
│   ├── src/
│   │   ├── components/    # Navbar, Footer, HeroBanner, etc.
│   │   ├── pages/         # Home, NewsDetail, Admin, etc.
│   │   ├── contexts/      # NewsContext, LanguageContext
│   │   ├── hooks/         # useLocalizedArticles
│   │   └── lib/           # API, translations, date utils
│   └── dist/              # Built files (not in git)
└── nginx-globaltimesrwanda.com  # Nginx config template
```

---

## Features

- 🌍 Trilingual support: English, Kinyarwanda, French
- 📰 News articles with rich HTML content
- 💬 Reader comments (with admin moderation)
- 🔗 Related articles section
- 📱 Social media share buttons + Open Graph previews
- 🖼️ Author profile photos
- 📢 Announcements
- 📊 Admin dashboard with statistics
- 🔐 JWT + Session authentication
- 📺 Hero banner with auto-advancing slides
