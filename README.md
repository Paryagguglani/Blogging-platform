# NextBlog - Premium Blogging Platform

A full-stack blogging platform built with Next.js, Supabase, and Google AI. This project implements a complete role-based access system, AI-generated post summaries, and a premium vanilla CSS design.

## Tech Stack

- **Frontend & Backend**: Next.js 15 (App Router)
- **Database & Authentication**: Supabase (PostgreSQL)
- **Styling**: Vanilla CSS (Custom Design System with Glassmorphism)
- **AI Integration**: Google Generative AI (Gemini 1.5 Flash)
- **Deployment**: Vercel / Netlify

## Features

- **Role-Based Access Control**:
  - **Viewer**: Can read posts, view AI summaries, and comment.
  - **Author**: Can create new posts, edit their own posts, and view comments.
  - **Admin**: Has full access, can edit/delete any post, moderate comments, and view user metrics.
- **AI Summaries**: Automatically generates a concise ~200-word summary for every new post using the Google AI API.
- **Cost Optimization**: AI summaries are generated *only once* upon post creation and stored in the database. Editing a post does not regenerate the summary to save API costs.
- **Premium Design**: Fully responsive, modern UI with glassmorphism, dynamic interactions, and fluid typography.
- **Post Management**: Full CRUD operations for posts and comments.
- **Search & Pagination**: Find posts easily with integrated search and paginated lists.

## Project Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd blogging-pltfrm
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Supabase**
   - Create a new project on [Supabase](https://supabase.com).
   - Go to the SQL Editor and run the contents of `supabase-schema.sql` (found in the root of this project) to set up the tables, triggers, and RLS policies.
   - Go to Authentication -> Providers and make sure Email/Password is enabled.

4. **Environment Variables**
   Create a `.env.local` file in the root directory and add the following:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   GOOGLE_AI_API_KEY=your_google_gemini_api_key
   ```

## How to run the project locally

Start the Next.js development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Test Accounts
You can create accounts normally through the Sign Up page. To test different roles, you can select the role during sign-up, or manually update the `role` column in the `users` table via the Supabase Dashboard to grant an account `Admin` access.

## Deployment Steps (Vercel)

1. Push your code to a GitHub repository.
2. Log in to [Vercel](https://vercel.com) and click "Add New Project".
3. Import your GitHub repository.
4. In the configuration step, add the Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `GOOGLE_AI_API_KEY`
5. Click "Deploy". Your app will be live in a few minutes.
