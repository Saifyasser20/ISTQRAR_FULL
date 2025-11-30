# API Services

This folder contains all the API service modules for connecting the frontend to the Istqrar backend.

## Configuration

Update the `API_BASE_URL` in `constants/api.ts` based on your environment:
- **Android Emulator**: `http://10.0.2.2:8000/api`
- **iOS Simulator**: `http://localhost:8000/api`
- **Physical Device**: `http://YOUR_LOCAL_IP:8000/api`

## Available Services

### Authentication (`authApi.ts`)
- `signIn(credentials)` - Login with email/phone and password
- `signUp(userData)` - Register new user
- `signOut()` - Logout and clear stored tokens
- `forgotPassword(emailOrPhone)` - Request password reset
- `getProfile()` - Get current user profile
- `updateProfile(data)` - Update user profile
- `changePassword(oldPassword, newPassword)` - Change password
- `isAuthenticated()` - Check if user is authenticated
- `getCurrentUser()` - Get stored user data

### Wallet (`walletApi.ts`)
- `getWallet()` - Get user's wallet balance
- `depositToWallet(amount)` - Add money to wallet
- `getTransactions(page)` - Get transaction history

### Loans (`loansApi.ts`)
- `getLoans(page)` - Get all user loans
- `getActiveLoan()` - Get currently active loan
- `getLoanHistory()` - Get completed loans
- `applyForLoan(data)` - Submit loan application
- `applyForLoanWithDocuments(data, docs)` - Submit with documents
- `repayLoan(loanId, amount)` - Make loan payment
- `getLoanById(loanId)` - Get specific loan details

### Gameya / Savings Circles (`gameyaApi.ts`)
- `getGameyas(page)` - Get all available gameyas
- `getMyGameyas()` - Get user's joined gameyas
- `getActiveGameyas()` - Get active gameyas with details
- `getGameyaById(id)` - Get specific gameya
- `joinGameya(id)` - Join a gameya circle
- `leaveGameya(id)` - Leave a gameya
- `contributeToGameya(id, month)` - Make contribution
- `getContributionHistory(id)` - Get payment history

### Startup (`startupApi.ts`)
- `getArticles(page)` - Get educational articles
- `getArticleById(id)` - Get specific article
- `getMentors(page)` - Get available mentors
- `getMentorById(id)` - Get mentor details
- `getMyGrants(page)` - Get user's grant applications
- `applyForGrant(data)` - Submit grant application

### Learning (`learningApi.ts`)
- `getCourses(page)` - Get all courses
- `getCourseById(id)` - Get course details
- `getCourseLessons(courseId)` - Get lessons for a course
- `getMyEnrollments()` - Get user's enrolled courses
- `enrollInCourse(courseId)` - Enroll in a course
- `getCourseProgress(courseId)` - Get progress percentage
- `completeLesson(lessonId)` - Mark lesson complete
- `issueCertificate(courseId)` - Request completion certificate
- `getMyCertificates()` - Get earned certificates

### Dashboard (`dashboardApi.ts`)
- `getDashboard()` - Get combined dashboard data (trust score, active gameya, active loan, recent transactions)

## Token Management

The `api.ts` module handles automatic:
- Token storage (using AsyncStorage)
- Adding Bearer token to requests
- Token refresh on 401 errors
- Clearing tokens on logout

## Usage Example

```typescript
import { signIn, getCurrentUser } from '@/services/authApi';
import { getDashboard } from '@/services/dashboardApi';

// Login
const response = await signIn({ email: 'user@example.com', password: 'password' });
if (response.success) {
  // User is logged in, tokens are automatically stored
  const dashboard = await getDashboard();
  console.log('Trust Score:', dashboard.trust_score);
}
```

## Backend Endpoints Reference

The frontend expects these backend endpoints:

### Authentication
- `POST /api/users/auth/signin/` - Login
- `POST /api/users/auth/signup/` - Register
- `POST /api/users/auth/forgot-password/` - Password reset
- `POST /api/token/refresh/` - Refresh JWT token

### User
- `GET/PUT/PATCH /api/users/users/me/` - Profile
- `GET /api/users/users/trust_score/` - Trust score
- `POST /api/users/users/change_password/` - Change password

### Wallet
- `GET /api/wallet/me/` - Get wallet
- `POST /api/wallet/deposit/` - Add money
- `GET /api/transactions/` - Transaction history

### Loans
- `GET/POST /api/loans/` - List/Create loans
- `GET /api/loans/active/` - Active loan
- `GET /api/loans/history/` - Loan history
- `POST /api/loans/{id}/repay/` - Repay loan

### Gameya
- `GET /api/gameyas/` - List gameyas
- `GET /api/gameyas/my_gameyas/` - User's gameyas
- `GET /api/gameyas/active/` - Active gameyas
- `POST /api/gameyas/{id}/join/` - Join
- `POST /api/gameyas/{id}/contribute/` - Contribute

### Startup
- `GET /api/startup/articles/` - Articles
- `GET/POST /api/startup/grants/` - Grant applications
- `GET /api/startup/mentors/` - Mentors

### Learning
- `GET /api/learning/courses/` - Courses
- `GET /api/learning/lessons/` - Lessons
- `GET/POST /api/learning/enrollments/` - Enrollments
- `GET /api/learning/enrolled/` - My enrollments
- `POST /api/learning/lessons/{id}/complete/` - Complete lesson

### Dashboard
- `GET /api/dashboard/` - Combined dashboard data

## Running the Backend

```bash
cd Istqrar-backend/istqrar_backend
python manage.py runserver 0.0.0.0:8000
```

Then update `API_BASE_URL` in `constants/api.ts` with your machine's IP address if testing on a physical device.
