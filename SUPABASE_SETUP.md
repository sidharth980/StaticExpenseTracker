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

## 2. Create the Database Schema

1. In your Supabase dashboard, go to the "SQL Editor" tab
2. Copy and paste the contents of `supabase/migrations/001_create_transactions_table.sql`
3. Click "Run" to execute the SQL and create the transactions table

## 3. Configure Environment Variables

1. In your Supabase dashboard, go to "Settings" → "API"
2. Copy the following values:
   - Project URL (looks like: `https://xxx.supabase.co`)
   - anon public key (starts with `eyJ...`)

3. Create a `.env` file in your project root:
```env
REACT_APP_SUPABASE_URL=https://your-project-ref.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your-anon-key-here
```

## 4. Install Dependencies

The Supabase client has already been installed. If you need to reinstall:

```bash
npm install @supabase/supabase-js
```

## 5. Test the Connection

1. Start your development server:
```bash
npm start
```

2. Open your app in the browser
3. If you see "Loading transactions..." followed by the normal interface, the connection is working
4. If you see an error message, check:
   - Your environment variables are correct
   - Your Supabase project is active
   - The database table was created successfully

## 6. Data Migration

If you have existing data in localStorage:
- The app will automatically detect localStorage data on first load
- It will ask if you want to migrate the data to Supabase
- After successful migration, localStorage data will be cleaned up

## 7. Row Level Security (Optional)

The current setup allows all operations without authentication. For production use, you may want to:

1. Enable authentication in Supabase
2. Modify the RLS policies to be user-specific
3. Add user authentication to your app

## Features Enabled

✅ **CRUD Operations**: Create, read, update, and delete transactions
✅ **Data Persistence**: All data stored in Supabase PostgreSQL database
✅ **Real-time Sync**: Data is immediately synced across devices
✅ **CSV Import/Export**: Import from CSV files, export to CSV
✅ **Data Migration**: Automatic migration from localStorage
✅ **Error Handling**: Proper error handling with user feedback
✅ **Loading States**: Loading indicators during database operations

## Troubleshooting

### "Missing Supabase environment variables" error
- Check that your `.env` file exists and has the correct variable names
- Restart your development server after adding environment variables

### "Failed to fetch transactions" error
- Verify your Supabase project URL and API key
- Check that the transactions table exists in your database
- Ensure your Supabase project is not paused (free tier projects auto-pause after inactivity)

### Import/export not working
- CSV import/export should work normally
- The app will import to Supabase instead of localStorage
- Existing CSV export functionality is unchanged

## Database Schema

The transactions table includes:
- `id`: Auto-incrementing primary key
- `date`: Date of the transaction
- `description`: Optional description
- `amount`: Transaction amount (decimal)
- `category`: Expense category
- `account`: Payment method/account
- `is_split`: Boolean for split expenses
- `created_at`: Timestamp when record was created
- `updated_at`: Timestamp when record was last updated

## Performance

The app includes several optimizations:
- Indexes on commonly queried fields (date, category, account)
- Efficient queries with proper ordering
- Minimal data transfer with selected fields only
- Optimistic UI updates for better user experience
