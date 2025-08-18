# Supabase Setup Guide

This guide will help you set up Supabase as the backend for your CSV Expense Tracker app.

## 1. Create a Supabase Project

1. Go to [supabase.io](https://supabase.io) and sign up/log in
2. Click "New Project" and fill in the details:
   - Organization: Select or create an organization
   - Project Name: `csv-expense-tracker` (or any name you prefer)
   - Database Password: Create a strong password (save it securely)
   - Region: Choose the closest region to your location
3. Click "Create new project"
4. Wait for the project to be set up (usually takes a few minutes)

## 2. Enable Authentication

1. In your Supabase dashboard, go to "Authentication" → "Settings"
2. Configure the following settings:
   - **Site URL**: `http://localhost:3000` (for development)
   - **Redirect URLs**: `http://localhost:3000` (add your production URL later)
3. Under "Auth Providers", ensure "Email" is enabled
4. You can optionally enable other providers (Google, GitHub, etc.)

## 3. Create the Database Schema

1. In your Supabase dashboard, go to the "SQL Editor" tab
2. Copy and paste the contents of `supabase/migrations/001_create_transactions_table.sql`
3. Click "Run" to execute the SQL and create the transactions table
4. Copy and paste the contents of `supabase/migrations/002_add_user_authentication.sql`
5. Click "Run" to execute the SQL and add user authentication support

## 4. Configure Environment Variables

1. In your Supabase dashboard, go to "Settings" → "API"
2. Copy the following values:
   - Project URL (looks like: `https://xxx.supabase.co`)
   - anon public key (starts with `eyJ...`)

3. Create a `.env` file in your project root:
```env
REACT_APP_SUPABASE_URL=https://your-project-ref.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your-anon-key-here
```

## 5. Install Dependencies

The Supabase client has already been installed. If you need to reinstall:

```bash
npm install @supabase/supabase-js
```

## 6. Test the Connection

1. Start your development server:
```bash
npm start
```

2. Open your app in the browser
3. You should see a "Welcome to Expense Tracker" screen with a sign-in prompt
4. Click "Get Started" or "Sign In" to create an account or log in
5. If you see any error messages, check:
   - Your environment variables are correct
   - Your Supabase project is active
   - The database tables were created successfully
   - Authentication is enabled in Supabase

## 7. Create Your First Account

1. Click "Get Started" on the welcome screen
2. Click "Sign Up" in the modal
3. Enter your email and password (minimum 6 characters)
4. Check your email for a confirmation link
5. Click the confirmation link to verify your account
6. Return to the app and sign in

## 8. Data Migration

If you have existing data in localStorage:
- The app will automatically detect localStorage data on first load
- It will ask if you want to migrate the data to Supabase
- After successful migration, localStorage data will be cleaned up

## 9. User Isolation & Security

✅ **User Authentication**: Each user has their own secure account
✅ **Data Isolation**: Users can only see and modify their own transactions
✅ **Row Level Security**: Database-level security ensures data privacy
✅ **Secure Access**: All operations require authentication

The app now includes complete user isolation:
- Each user's transactions are stored separately
- Row Level Security (RLS) prevents cross-user data access
- All database operations are user-specific
- Sign up, sign in, and password reset functionality

## Features Enabled

✅ **User Authentication**: Secure sign-up, sign-in, and password reset
✅ **Data Isolation**: Each user's data is completely separate and secure
✅ **CRUD Operations**: Create, read, update, and delete transactions
✅ **Data Persistence**: All data stored in Supabase PostgreSQL database
✅ **Real-time Sync**: Data is immediately synced across devices
✅ **CSV Import/Export**: Import from CSV files, export to CSV
✅ **Data Migration**: Automatic migration from localStorage
✅ **Error Handling**: Proper error handling with user feedback
✅ **Loading States**: Loading indicators during database operations
✅ **Row Level Security**: Database-level security policies

## Troubleshooting

### "Missing Supabase environment variables" error
- Check that your `.env` file exists and has the correct variable names
- Restart your development server after adding environment variables

### "Failed to fetch transactions" error
- Verify your Supabase project URL and API key
- Check that the transactions table exists in your database
- Ensure your Supabase project is not paused (free tier projects auto-pause after inactivity)

### "You must be logged in" error
- Make sure you're signed in to your account
- Check that your session hasn't expired
- Try signing out and signing back in

### Can't create account / email not confirmed
- Check your email (including spam folder) for the confirmation link
- Make sure you clicked the confirmation link
- In Supabase dashboard, check Authentication → Users to see if the user was created
- Ensure email confirmation is properly configured in Authentication settings

### Import/export not working
- CSV import/export should work normally after authentication
- The app will import to Supabase and associate with your user account
- Only your own transactions will be exported

## Database Schema

The transactions table includes:
- `id`: Auto-incrementing primary key
- `user_id`: UUID linking to the authenticated user (foreign key)
- `date`: Date of the transaction
- `description`: Optional description
- `amount`: Transaction amount (decimal)
- `category`: Expense category
- `account`: Payment method/account
- `is_split`: Boolean for split expenses
- `created_at`: Timestamp when record was created
- `updated_at`: Timestamp when record was last updated

**Security Features:**
- Row Level Security (RLS) enabled
- User-specific policies prevent cross-user data access
- Automatic user_id assignment via database trigger
- Authentication required for all operations

## Performance

The app includes several optimizations:
- Indexes on commonly queried fields (date, category, account)
- Efficient queries with proper ordering
- Minimal data transfer with selected fields only
- Optimistic UI updates for better user experience
