# Submission Explanation

## 1. AI Tools
**Which tool(s) you used and why you selected them:**
I used **Antigravity**, an advanced AI coding assistant developed by Google DeepMind. I selected it because of its powerful agentic capabilities, which allow it to autonomously scaffold projects, write full-stack code, execute terminal commands, and debug in real-time. It seamlessly integrates context awareness of my local file system and development environment, significantly accelerating the development process for a Next.js App Router and Supabase integration.

**How it helped in development:**
Antigravity mapped out the exact Supabase SQL schema with Row-Level Security (RLS) policies out of the box. It scaffolded the Next.js 15 App Router architecture with Server Actions, efficiently setting up complex Supabase Auth middleware. It also designed a premium vanilla CSS UI rapidly and integrated the Google Generative AI API smoothly without needing to switch contexts or manually look up boilerplate code.

## 2. Feature Logic
**Authentication flow:**
Authentication is handled via Supabase Auth using Email/Password. Server-side middleware intercepts requests and checks the authentication session using `@supabase/ssr`. This ensures protected routes (like `/dashboard` and `/posts/new`) correctly redirect unauthenticated users to `/login`.

**Role-based access:**
Roles (Viewer, Author, Admin) are stored in a custom `users` table that stays synchronized with Supabase's `auth.users` via a PostgreSQL trigger. 
- The Next.js UI conditionally renders components (e.g., the "Edit" button or "Dashboard" link) based on the user's role. 
- Backend Server Actions strictly verify the `auth.uid()` against the `author_id` of the post and the `role` column in the `users` table before performing any mutations (Insert/Update/Delete).
- The Supabase database enforces Row-Level Security (RLS) policies to prevent direct API tampering.

**Post creation logic:**
When an Author submits the New Post form, a Next.js Server Action captures the `FormData`. It verifies the user session and role. Before database insertion, it synchronously calls the Google AI utility to generate the post summary. The `title`, `body`, `image_url`, `author_id`, and the newly generated `summary` are then inserted into the `posts` table as a single atomic transaction.

**AI summary generation flow:**
The application uses the `@google/generative-ai` package calling the `gemini-1.5-flash` model. During the post creation Server Action, the post's title and body are passed into a prompt asking for a concise ~200-word summary. The response is awaited and stored directly into the database row for that post.

## 3. Cost Optimization
**Token reduction strategies:**
To reduce the number of tokens processed by the AI model, the prompt is kept extremely concise, and only the `title` and `body` of the post are sent. We specifically request a short ~200-word output to minimize output tokens.

**Generating summary only once & Storing summaries to avoid repeated API calls:**
The AI API is invoked *strictly* during the creation of a new post. The generated summary is stored persistently in the Supabase `posts` table in the `summary` column. 
When users view the post listing page or the single post page, the application simply queries the database. This eliminates the need to call the Google AI API on every page load, achieving a zero-cost read architecture. Furthermore, when a post is edited, the system intentionally does not regenerate the summary, preserving the original one and bypassing additional AI inference costs entirely.

## 4. Development Understanding
**A bug you encountered and how you resolved it:**
During development, there was an issue where importing the custom `Navbar` component into Next.js's `RootLayout` failed due to conflicting HTML wrapper tags in the default Next.js template (the `min-h-full flex flex-col` body class conflicted with my premium vanilla CSS architecture). 
*Resolution*: I utilized a direct replacement approach, removing the Next.js Tailwind-based defaults and explicitly writing a clean `<body>` structure with the `<Navbar />` prepended before the `<main>` children wrapper. Additionally, PowerShell syntax limitations preventing `&&` usage in package uninstallation led to a pivot toward manually overriding styles in `globals.css` rather than completely gutting the builder dependencies.

**Key architectural decisions in your project:**
1. **Server Actions vs API Routes**: I heavily favored Next.js Server Actions over API Routes. This tightly couples form submissions to secure server-side logic, reducing client-side JavaScript, eliminating the need for complex fetch wrappers, and natively handling cache revalidation (`revalidatePath`).
2. **Vanilla CSS for Styling Control**: As per constraints, TailwindCSS was completely bypassed in favor of a robust, custom Vanilla CSS file (`globals.css`) leveraging CSS Variables. This enforces a consistent "glassmorphic" design system without utility-class clutter.
3. **Database-Level Role Syncing**: Instead of relying purely on JSON metadata within Supabase Auth, a dedicated `public.users` table is maintained via PostgreSQL triggers. This allows for complex joins (e.g., querying post authors) and makes RLS policies significantly easier to write and maintain securely.
