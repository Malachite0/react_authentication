# Authentication React App

A full-stack authentication application built with React (frontend) and Express.js (backend), featuring email verification, password reset, and Google OAuth integration.

## Features

- User registration and login
- Email verification via SendGrid
- Password reset functionality
- Google OAuth authentication
- JWT-based authentication
- User profile management
- Protected routes

## Tech Stack

### Frontend
- React 19
- React Router 7
- Vite
- Axios

### Backend
- Node.js
- Express.js
- JWT (JSON Web Tokens)
- bcrypt (password hashing)
- SendGrid (email service)
- Google OAuth 2.0
- LowDB (JSON database)

## Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v14 or higher)
- npm or yarn
- A SendGrid account (for email functionality)
- A Google Cloud Console project (for OAuth)

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd authentication_react
```

### 2. Backend Setup

1. Navigate to the backend directory:
```bash
cd back-end
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the `back-end` directory:
```bash
cp .env.example .env
```

4. Configure your `.env` file with the following variables:

```env
# Server Configuration
PORT=3000

# JWT Secret - Generate a strong random string
# Generate one using: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
JWT_SECRET=your-secret-key-here-change-this-in-production

# Frontend URL
FRONTEND_URL=http://localhost:5173

# Email Configuration (SendGrid)
SENDGRID_API_KEY=your-sendgrid-api-key-here
EMAIL_FROM=your-email@example.com

# Google OAuth Configuration
GOOGLE_CLIENT_ID=your-google-client-id-here
GOOGLE_CLIENT_SECRET=your-google-client-secret-here
GOOGLE_OAUTH_CALLBACK_URL=http://localhost:3000/auth/google/callback
```

#### Getting Your SendGrid API Key

1. Sign up for a SendGrid account at https://sendgrid.com
2. Go to Settings > API Keys
3. Create a new API key with "Full Access" permissions
4. Copy the API key and add it to your `.env` file
5. Verify your sender email address in SendGrid (Settings > Sender Authentication)

#### Setting Up Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API
4. Go to Credentials > Create Credentials > OAuth 2.0 Client ID
5. Configure the OAuth consent screen
6. Add authorized redirect URI: `http://localhost:3000/auth/google/callback` (for development)
7. Copy the Client ID and Client Secret to your `.env` file
8. For production, add your production callback URL in Google Cloud Console

### 3. Frontend Setup

1. Navigate to the frontend directory:
```bash
cd ../front-end
```

2. Install dependencies:
```bash
npm install
```

3. (Optional) Create a `.env` file in the `front-end` directory if you need to customize the backend URL:
```env
VITE_BACKEND_URL=http://localhost:3000
```

**Note:** By default, the frontend proxies API requests to `http://localhost:3000`. If your backend is running on a different URL, set the `VITE_BACKEND_URL` environment variable.

## Running the Application

### Development Mode

1. Start the backend server:
```bash
cd back-end
npm start
```

The backend will run on `http://localhost:3000` (or the port specified in your `.env` file).

2. In a new terminal, start the frontend development server:
```bash
cd front-end
npm run dev
```

The frontend will run on `http://localhost:5173` (or the next available port).

### Production Build

1. Build the frontend:
```bash
cd front-end
npm run build
```

2. The built files will be in the `front-end/dist` directory.

## Environment Variables Reference

### Backend (.env)

| Variable | Description | Required | Example |
|----------|-------------|----------|---------|
| `PORT` | Server port number | No | `3000` |
| `JWT_SECRET` | Secret key for JWT tokens | Yes | Random 64-byte hex string |
| `FRONTEND_URL` | URL of the frontend application | Yes | `http://localhost:5173` |
| `SENDGRID_API_KEY` | SendGrid API key for emails | Yes | `SG.xxxxxxxxxxxxx` |
| `EMAIL_FROM` | Verified sender email address | Yes | `noreply@example.com` |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID | Yes | `xxxxx.apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret | Yes | `GOCSPX-xxxxxxxxxxxxx` |
| `GOOGLE_OAUTH_CALLBACK_URL` | Google OAuth callback URL | Yes | `http://localhost:3000/auth/google/callback` |

### Frontend (.env)

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `VITE_BACKEND_URL` | Backend server URL | No | `http://localhost:3000` |

## Important Configuration Notes

### What to Change for Production

1. **JWT Secret**: Generate a strong, random secret key. Never use the example value in production.
2. **FRONTEND_URL**: Update to your production frontend URL (e.g., `https://yourdomain.com`)
3. **GOOGLE_OAUTH_CALLBACK_URL**: Update to your production callback URL (e.g., `https://api.yourdomain.com/auth/google/callback`)
4. **EMAIL_FROM**: Use a verified sender email address from SendGrid
5. **Database**: The application uses a JSON file (`db.json`) for storage. For production, consider migrating to a proper database (PostgreSQL, MongoDB, etc.)

### Google OAuth Callback URL

When deploying to production, make sure to:
1. Add your production callback URL to Google Cloud Console
2. Update the `GOOGLE_OAUTH_CALLBACK_URL` in your `.env` file
3. Update the authorized JavaScript origins in Google Cloud Console

### SendGrid Email Verification

Before sending emails:
1. Verify your sender email address in SendGrid
2. For production, consider setting up domain authentication in SendGrid
3. Ensure your `EMAIL_FROM` address matches a verified sender

## API Endpoints

### Authentication
- `POST /api/sign-up` - User registration
- `POST /api/log-in` - User login
- `PUT /api/verify-email` - Verify email address
- `PUT /api/forgot-password/:email` - Request password reset
- `PUT /api/users/:passwordResetCode/reset-password` - Reset password

### OAuth
- `GET /api/auth/google/url` - Get Google OAuth URL
- `GET /auth/google/callback` - Google OAuth callback

### User
- `PUT /api/users/:userId` - Update user profile (requires authentication)

## Database

The application uses LowDB with a JSON file (`db.json`) for data storage. The database file is automatically created when the server starts.

**Important:** The `db.json` file is excluded from version control via `.gitignore` as it contains user data. Make sure to back up this file regularly in production.

## Security Notes

1. **Never commit `.env` files** - They contain sensitive information
2. **Use strong JWT secrets** - Generate a cryptographically secure random string
3. **Verify email addresses** - Always verify sender emails in SendGrid
4. **Use HTTPS in production** - Never use HTTP for authentication in production
5. **Keep dependencies updated** - Regularly update npm packages to patch security vulnerabilities

## Troubleshooting

### Email Not Sending
- Verify your SendGrid API key is correct
- Ensure your sender email is verified in SendGrid
- Check SendGrid activity logs for errors

### Google OAuth Not Working
- Verify your Google OAuth credentials are correct
- Ensure the callback URL matches exactly in Google Cloud Console
- Check that the Google+ API is enabled in your Google Cloud project

### Database Issues
- Ensure the `back-end` directory has write permissions
- Check that `db.json` is not corrupted (delete it to start fresh)


