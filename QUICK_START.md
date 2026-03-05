# 🚀 Quick Start Guide

Get the Brain-Behavior Smart Learning System up and running in 5 minutes!

## Option 1: With Docker (Recommended)

### Prerequisites
- Docker and Docker Compose installed
- 4GB+ RAM available

### Steps

1. **Navigate to project root:**
   ```bash
   cd autism_student
   ```

2. **Start all services:**
   ```bash
   docker-compose up --build
   ```

3. **Wait for containers to start** (2-3 minutes)

4. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/api/docs

5. **Default test credentials:**
   - Email: `test@example.com`
   - Password: `testpassword123`

## Option 2: Local Development Setup

### Backend Setup (Python)

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Setup database (Optional - PostgreSQL needed)
# Make sure PostgreSQL is running

# Copy environment file
cp .env.example .env

# Edit .env with your settings
nano .env

# Start the server
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Backend will run at: http://localhost:8000

### Frontend Setup (Node.js)

In another terminal:

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will run at: http://localhost:3000

## 🎯 First Time Setup Checklist

- [ ] Backend running on port 8000
- [ ] Frontend running on port 3000
- [ ] Can access landing page
- [ ] Can create new account
- [ ] Can login with credentials
- [ ] Dashboard loads without errors
- [ ] Can start a learning session

## 🧪 Test the System

1. **Create Account**
   - Go to http://localhost:3000/auth/signup
   - Fill in details (Teacher role recommended)
   - Click "Create Account"

2. **Login**
   - Go to http://localhost:3000/auth/login
   - Enter credentials
   - Click "Login"

3. **Start Session**
   - Click "Start Session" on dashboard
   - Allow camera access
   - Click "Start Detection"
   - Watch emotion detection in action

4. **View Reports**
   - Go to "Reports" tab
   - Select "Weekly" or "Monthly"
   - View emotion distribution charts

## 📊 API Testing with Swagger

Visit http://localhost:8000/api/docs to:
- View all API endpoints
- Test endpoints directly
- See request/response formats

## 🆘 Troubleshooting

### Port Already in Use
```bash
# Find and kill process using port 3000
lsof -ti:3000 | xargs kill -9

# For port 8000
lsof -ti:8000 | xargs kill -9
```

### Database Connection Error
- Ensure PostgreSQL is running
- Check DATABASE_URL in .env
- Update credentials if needed

### Module Not Found Error
- Backend: `pip install -r requirements.txt` again
- Frontend: `npm install` again

### CORS Error
- Check CORS_ORIGINS in backend .env
- Should include http://localhost:3000

## 📚 Next Steps

1. **Explore the codebase**
   - Backend: `backend/app/`
   - Frontend: `frontend/app/` and `frontend/components/`

2. **Read the documentation**
   - Full README.md for architecture
   - API docs at http://localhost:8000/api/docs

3. **Customize**
   - Update color scheme in `frontend/tailwind.config.ts`
   - Modify AI models in `backend/app/ai_modules/`
   - Add new features to components

4. **Deploy**
   - Frontend: Deploy to Vercel
   - Backend: Deploy with Docker to cloud provider

## 🎨 UI Preview

The system features:
- Premium dark theme with gold accents
- Smooth animations with Framer Motion
- Real-time emotion detection visualization
- Interactive charts and analytics
- Responsive design for all devices

## ✨ Key Features to Try

1. **Emotion Detection**: Start a session and watch real-time emotion detection
2. **Analytics Dashboard**: View detailed emotion and attention analytics
3. **Reports**: Generate weekly and monthly progress reports
4. **Responsive Design**: Test on mobile devices

## 💡 Tips

- Use Chrome/Edge for best performance
- Allow camera permissions when prompted
- Clear browser cache if you see issues
- Check browser console for errors (F12)

## 📞 Support

For issues or questions:
1. Check the README.md for detailed documentation
2. Review API docs at http://localhost:8000/api/docs
3. Check Flask/Django logs for backend errors
4. Open browser developer tools (F12) for frontend issues

---

## 🎯 Demo Accounts - NEW (Fully Tested & Working) ✅

The system now includes **4 pre-configured demo accounts** for testing all roles!

### Test Credentials (Password: any value)
```
parent@local.dev      (Parent)   → See: Alex (8yo) + Jordan (9yo)
teacher@local.dev     (Teacher)  → See: Alex (8yo) + Jordan (9yo)  
admin@local.dev       (Admin)    → See: All students + system overview
demo@local.dev        (Student)  → See: Own profile only
```

### Two Pre-Made Students Ready to Test
1. **Alex Student** (Age 8, Beginner)
   - Autism Level: Level 2
   - Stars: 45 | Points: 230 | Courses: 3

2. **Jordan Learn** (Age 9, Intermediate)
   - Autism Level: Level 1  
   - Stars: 62 | Points: 315 | Courses: 5

Both are linked to parent and teacher accounts for testing.

### System Status ✅
- ✅ All role-based endpoints working
- ✅ Dashboards return correct data per role
- ✅ Auth redirects on failures
- ✅ Progress tracking functional
- ✅ 404 errors resolved

**Ready? Open http://localhost:3001 and sign in! 🚀**

**Happy Learning! 🎓**
