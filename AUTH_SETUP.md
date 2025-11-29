# Authentication Setup Guide

This guide covers setting up user authentication with login, signup, and Google OAuth for AgriMap.

## Backend Setup

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Configure Environment Variables

Create a `.env` file in the `backend` directory:

```bash
cp .env.example .env
```

Update the following variables in `.env`:

```env
DJANGO_SECRET_KEY=your-secret-key-here
DEBUG=True
GOOGLE_OAUTH_CLIENT_ID=your-google-client-id
GOOGLE_OAUTH_CLIENT_SECRET=your-google-client-secret
JWT_ACCESS_MINUTES=60
JWT_REFRESH_DAYS=7
```

### 3. Run Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### 4. Create a Superuser (Optional)

```bash
python manage.py createsuperuser
```

### 5. Start the Backend Server

```bash
python manage.py runserver
```

## Frontend Setup

### 1. Install Dependencies

```bash
cd frontend-next
npm install
```

### 2. Configure Environment Variables

Update `.env.local`:

```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
NEXT_PUBLIC_MAPBOX_TOKEN=your-mapbox-token
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id
```

### 3. Start the Development Server

```bash
npm run dev
```

## Google OAuth Setup

### 1. Create Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API
4. Go to **Credentials** → **Create Credentials** → **OAuth Client ID**
5. Configure OAuth consent screen
6. Create credentials for:
   - **Application type**: Web application
   - **Authorized JavaScript origins**: `http://localhost:3000`
   - **Authorized redirect URIs**: `http://localhost:3000/auth/callback`

### 2. Copy Credentials

Copy the **Client ID** and **Client Secret** to your environment files:
- Backend: `backend/.env`
- Frontend: `frontend-next/.env.local`

## API Endpoints

### Authentication

- **POST** `/api/users/register/` - Register new user
- **POST** `/api/users/login/` - Login with username/password
- **POST** `/api/users/token/refresh/` - Refresh access token
- **POST** `/api/users/google/login/` - Login with Google OAuth
- **GET** `/api/users/me/` - Get current user details
- **GET/PUT/PATCH** `/api/users/profile/` - Get/update user profile

## Usage

### Login

```typescript
import { useAuth } from '@/contexts/AuthContext';

const { login } = useAuth();
await login('username', 'password');
```

### Register

```typescript
const { register } = useAuth();
await register({
  username: 'johndoe',
  email: 'john@example.com',
  password: 'password123',
  password2: 'password123',
  first_name: 'John',
  last_name: 'Doe'
});
```

### Logout

```typescript
const { logout } = useAuth();
logout();
```

### Access Current User

```typescript
const { user, isAuthenticated } = useAuth();

if (isAuthenticated) {
  console.log(user.email);
}
```

## Components

### User Menu

Add the `UserMenu` component to your navigation:

```tsx
import UserMenu from '@/components/UserMenu';

<nav>
  {/* other nav items */}
  <UserMenu />
</nav>
```

### Protected Routes

Create a protected route wrapper:

```tsx
'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function ProtectedPage({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/auth/login');
    }
  }, [isAuthenticated, loading, router]);

  if (loading) return <div>Loading...</div>;
  if (!isAuthenticated) return null;

  return <>{children}</>;
}
```

## Security Notes

1. **HTTPS in Production**: Always use HTTPS in production
2. **Secure Cookies**: Enable `httpOnly` cookies for JWT tokens
3. **CORS**: Configure CORS properly in production
4. **Environment Variables**: Never commit `.env` files to version control
5. **Token Expiration**: Tokens expire after the configured time
6. **Refresh Tokens**: Implement token refresh logic for better UX

## Troubleshooting

### Google Login Not Working

1. Check that Google Client ID is correctly set in both backend and frontend
2. Verify authorized origins in Google Cloud Console
3. Clear browser cache and cookies
4. Check browser console for errors

### JWT Token Errors

1. Ensure backend is running on correct port
2. Check CORS configuration
3. Verify token is being sent in Authorization header
4. Check token expiration settings

### User Not Persisting After Login

1. Check localStorage in browser DevTools
2. Verify AuthProvider is wrapping your app in `layout.tsx`
3. Check for console errors in browser

## Next Steps

1. Add password reset functionality
2. Implement email verification
3. Add two-factor authentication
4. Create user profile management page
5. Add role-based access control (RBAC)
