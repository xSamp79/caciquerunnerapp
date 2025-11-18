# Cacique Runner - Setup Guide

## Overview

Cacique Runner is a responsive web application for running coaches and athletes. It provides weekly training plans, progress tracking, and feedback management.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS + Shadcn/UI
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth (Email/Password)
- **Storage**: Supabase Storage (for workout photos)

## Brand Identity

- **Primary Color**: #0056b3 (Deep Blue)
- **Accent Color**: #39ff14 (Neon Green)
- **Slogan**: "Nunca dudes."
- **Font**: Inter

## Features Implemented

### Authentication
- Email/password registration and login
- Role-based access (Athlete/Coach)
- Profile management

### Athlete Features
- View weekly training plans
- Mark workouts as completed
- Add feedback and photos to workouts
- Track progress statistics
- View workout details

### Coach Features
- View assigned athletes
- Create weekly training plans
- Assign workouts with detailed information
- View athlete feedback and progress

## Database Schema

The application uses the following main tables:

- `profiles`: User information and roles
- `plans`: Weekly training plans
- `workouts`: Individual workout sessions
- `feedbacks`: Athlete feedback on workouts

All tables have Row Level Security (RLS) enabled for data protection.

## Running the Application

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Environment variables**:
   The `.env` file is already configured with Supabase credentials.

3. **Run development server**:
   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

## App Structure

```
/app
  ├── page.tsx              # Landing page
  ├── login/                # Login page
  ├── register/             # Registration page
  ├── dashboard/            # Main dashboard (role-based)
  ├── workout/[id]/         # Workout detail page
  └── profile/              # User profile page

/components
  ├── dashboard/
  │   ├── AthleteDashboard.tsx
  │   └── CoachDashboard.tsx
  ├── Navbar.tsx
  ├── Footer.tsx
  └── MobileNav.tsx

/lib
  └── supabase/
      ├── client.ts         # Supabase client configuration
      ├── auth.ts           # Authentication functions
      └── queries.ts        # Database queries
```

## User Roles

### Athlete
- Receives weekly training plans
- Tracks workout completion
- Provides feedback on workouts
- Views personal statistics

### Coach
- Creates training plans for athletes
- Monitors athlete progress
- Reviews workout feedback
- Manages multiple athletes

## Mobile Responsiveness

- Desktop: Full sidebar and navigation
- Tablet: Collapsible sidebar, grid layouts
- Mobile: Bottom tab navigation, stacked layouts

## Next Steps

To fully test the application:

1. **Register as a Coach**: Create an account with the "Entrenador" role
2. **Register as an Athlete**: Create another account with the "Corredor" role
3. **Assign Coach**: Manually update the athlete's `coach_id` in the database to link them
4. **Create Plans**: Log in as coach and create training plans
5. **View Plans**: Log in as athlete to see and complete workouts

## Notes

- Storage bucket "workout-photos" is configured for workout feedback images
- All migrations are already applied
- RLS policies ensure data security and proper access control
