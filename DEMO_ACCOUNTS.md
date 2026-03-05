# Demo Accounts & Testing Guide

## ✅ System Status

**Backend**: ✓ Running on `http://localhost:8000`  
**Frontend**: ✓ Running on `http://localhost:3001`  
**Database**: Demo mode (in-memory storage)

---

## 🔐 Demo User Accounts

All demo accounts work with **any password** (demo mode accepts all).

### 1. **Student Account**
```
Email: demo@local.dev
Password: (any)
Role: Student
Linked Students: None (owns their own profile)
```

### 2. **Parent Account** 
```
Email: parent@local.dev
Password: (any)
Role: Parent
Can View Students:
  • Alex Student (ID: 1)
    - Age: 8, Level: beginner
    - Autism Level: level_2
    - Stars: 45, Points: 230, Courses: 3
  
  • Jordan Learn (ID: 2)
    - Age: 9, Level: intermediate
    - Autism Level: level_1
    - Stars: 62, Points: 315, Courses: 5
```

### 3. **Teacher Account**
```
Email: teacher@local.dev
Password: (any)
Role: Teacher
Can View Students:
  • Alex Student (ID: 1)
  • Jordan Learn (ID: 2)
```

### 4. **Admin Account**
```
Email: admin@local.dev
Password: (any)
Role: Admin
Can View:
  • All students (2 total)
  • All parent-student linkages (1 parent)
  • All teacher-student linkages (1 teacher)
```

---

## 📋 Testing Checklist

### 1. **Login Flow**
- [ ] Navigate to `http://localhost:3001`
- [ ] Click "Sign In" 
- [ ] Enter `parent@local.dev` and any password
- [ ] Click "Sign In"
- [ ] Should redirect to `/dashboard`

### 2. **Parent Dashboard**
- [ ] You should see "My Students" section
- [ ] Student list should show:
  - [ ] Alex Student (8 years old, beginner)
  - [ ] Jordan Learn (9 years old, intermediate)
- [ ] Clicking a student should load their profile
- [ ] Student stats should display correctly
  - [ ] Stars: 45 for Alex, 62 for Jordan
  - [ ] Points: 230 for Alex, 315 for Jordan

### 3. **Teacher Dashboard** 
- [ ] Log out and sign in as `teacher@local.dev`
- [ ] Should see same 2 students in teacher view
- [ ] Can view student results and progress

### 4. **Admin Dashboard**
- [ ] Log out and sign in as `admin@local.dev`
- [ ] Should see admin overview
- [ ] System should display:
  - [ ] Total students: 2
  - [ ] Total parents: 1
  - [ ] Total teachers: 1
  - [ ] Parent-student mapping
  - [ ] Teacher-student mapping

### 5. **API Endpoints** (Direct Testing)

**Parent Students Endpoint:**
```bash
# Should return 2 students
curl http://localhost:8000/api/learning/parent/parent@local.dev/students
```

**Teacher Students Endpoint:**
```bash
# Should return 2 students  
curl http://localhost:8000/api/learning/teacher/teacher@local.dev/students
```

**Admin Overview Endpoint:**
```bash
# Should return all users and mappings
curl http://localhost:8000/api/learning/admin/overview
```

---

## 🔄 Auth Redirect on API Failures

All role-based endpoints return correct data. If a 401 Unauthorized occurs:
- Frontend auth store detects 401
- User is redirected to `/auth/login`
- Previous route is remembered (can return after login)

---

## 📝 Notes

- Demo data is stored in memory and resets when backend restarts
- No database is required (PostgreSQL connection is optional)
- Progress tracking and emoji detection use demo fallback values
- All role-segregation is fully functional

---

## 🚀 Next Steps

1. Test login with each demo account
2. Verify dashboards load without errors
3. Check that student data displays correctly per role
4. Confirm emotion detection works (uses fallback if DeepFace unavailable)
5. Test progress tracking and reward system

---

## ⚠️ Troubleshooting

**Issue**: Getting 404 on role endpoints  
**Solution**: Ensure backend is running with latest code (demo_students not overwritten)

**Issue**: Dashboard shows no students  
**Solution**: Clear browser cache and localStorage, log in again

**Issue**: Progress page shows "undefined"  
**Solution**: Already fixed - metrics state now properly referenced

**Issue**: Port already in use  
**Solution**: 
```bash
# Kill existing processes
Get-Process python | Stop-Process -Force
Get-Process node | Stop-Process -Force
```

Then restart servers.
