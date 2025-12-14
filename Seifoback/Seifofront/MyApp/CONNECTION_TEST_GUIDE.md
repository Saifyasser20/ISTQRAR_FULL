# Frontend-Backend Connection Test Guide

## Quick Test Methods

### Method 1: Use the Test Screen (Recommended)

1. **Navigate to the test screen in your app:**
   ```
   In your app, navigate to: /test-connection
   ```

2. **Or add a test button to your login screen temporarily:**
   ```typescript
   // In app/signin.tsx, add a test button
   <TouchableOpacity onPress={() => router.push('/test-connection')}>
     <Text>Test Connection</Text>
   </TouchableOpacity>
   ```

3. **The test screen will show:**
   - ✅ Backend server reachability
   - ✅ API endpoints accessibility
   - ✅ Authentication flow test
   - ❌ Any connection errors

### Method 2: Check in Browser (Web/Expo Web)

1. **Open your app in web browser:**
   ```bash
   cd D:\MyApp\MyApp
   npx expo start --web
   ```

2. **Open browser console (F12) and run:**
   ```javascript
   fetch('http://localhost:8000/api/users/auth/signin/', {
     method: 'POST',
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify({ email: 'test', password: 'test' })
   })
   .then(r => r.json())
   .then(console.log)
   .catch(console.error)
   ```

### Method 3: Test Sign Up Flow

1. **Start your app:**
   ```bash
   cd D:\MyApp\MyApp
   npx expo start
   ```

2. **Try to sign up:**
   - Go to Sign Up screen
   - Fill in the form
   - Submit
   - Check if you get:
     - ✅ Success message → Connection working!
     - ❌ Network error → Connection issue
     - ❌ 404 error → Wrong API URL
     - ❌ CORS error → Backend CORS not configured

### Method 4: Check Backend Logs

1. **Make sure Django server is running:**
   ```bash
   cd D:\Istqrar-backend\istqrar_backend
   python manage.py runserver 0.0.0.0:8000
   ```

2. **Watch the terminal** - you should see requests when the app tries to connect:
   ```
   [29/Nov/2025 02:18:04] "POST /api/users/auth/signup/ HTTP/1.1" 201 123
   ```

## Current Configuration

**Frontend API URL:** `http://localhost:8000/api` (in `constants/api.ts`)

**Backend Server:** Should be running on `http://0.0.0.0:8000`

## Common Issues & Solutions

### Issue 1: "Network Error" or "Cannot connect"
**Solution:**
- Make sure Django server is running
- Check if port 8000 is not blocked by firewall
- For physical devices, use your computer's IP address instead of localhost

### Issue 2: "404 Not Found"
**Solution:**
- Check that API endpoints match between frontend and backend
- Verify the API_BASE_URL is correct
- Make sure Django server is running

### Issue 3: "CORS Error"
**Solution:**
- Already configured in `settings.py` with `CORS_ALLOW_ALL_ORIGINS = True`
- If still getting errors, restart Django server

### Issue 4: "401 Unauthorized"
**Solution:**
- This is actually good! It means connection is working
- You just need to authenticate first

## Testing Checklist

- [ ] Django server is running (`python manage.py runserver 0.0.0.0:8000`)
- [ ] Frontend API URL is correct in `constants/api.ts`
- [ ] Can access `http://localhost:8000/admin/` in browser
- [ ] Test screen shows green checkmarks
- [ ] Sign up flow works
- [ ] Sign in flow works
- [ ] Dashboard loads data

## Next Steps After Verification

Once connection is confirmed:
1. ✅ Test sign up
2. ✅ Test sign in
3. ✅ Test wallet operations
4. ✅ Test loan applications
5. ✅ Test Gam3ya features

