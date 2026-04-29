-- Drop existing tables
DROP TABLE IF EXISTS public.comments CASCADE;
DROP TABLE IF EXISTS public.posts CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;

-- Create Users Table (extends Supabase auth.users)
CREATE TABLE public.users (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('Author', 'Viewer', 'Admin')) DEFAULT 'Viewer',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Posts Table
CREATE TABLE public.posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  image_url TEXT,
  author_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  summary TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Comments Table
CREATE TABLE public.comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  comment_text TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Turn on Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

-- Policies for Users Table
-- Everyone can view user profiles
CREATE POLICY "Users can view all profiles" ON public.users FOR SELECT USING (true);
-- Users can only update their own profile, or admins can update any
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id OR (SELECT role FROM public.users WHERE id = auth.uid()) = 'Admin');
-- Users are inserted automatically via trigger (see below)

-- Policies for Posts Table
-- Everyone can view posts
CREATE POLICY "Everyone can view posts" ON public.posts FOR SELECT USING (true);
-- Authors and Admins can create posts
CREATE POLICY "Authors and Admins can create posts" ON public.posts FOR INSERT WITH CHECK (
  auth.uid() = author_id AND 
  ((SELECT role FROM public.users WHERE id = auth.uid()) IN ('Author', 'Admin'))
);
-- Authors can edit their own posts, Admins can edit any post
CREATE POLICY "Authors and Admins can update posts" ON public.posts FOR UPDATE USING (
  (auth.uid() = author_id AND (SELECT role FROM public.users WHERE id = auth.uid()) = 'Author') OR 
  ((SELECT role FROM public.users WHERE id = auth.uid()) = 'Admin')
);
-- Authors can delete their own posts, Admins can delete any post
CREATE POLICY "Authors and Admins can delete posts" ON public.posts FOR DELETE USING (
  (auth.uid() = author_id AND (SELECT role FROM public.users WHERE id = auth.uid()) = 'Author') OR 
  ((SELECT role FROM public.users WHERE id = auth.uid()) = 'Admin')
);

-- Policies for Comments Table
-- Everyone can view comments
CREATE POLICY "Everyone can view comments" ON public.comments FOR SELECT USING (true);
-- Anyone authenticated can create comments
CREATE POLICY "Authenticated users can create comments" ON public.comments FOR INSERT WITH CHECK (auth.uid() = user_id);
-- Users can edit/delete their own comments, Admins can edit/delete any
CREATE POLICY "Users and Admins can update comments" ON public.comments FOR UPDATE USING (
  auth.uid() = user_id OR ((SELECT role FROM public.users WHERE id = auth.uid()) = 'Admin')
);
CREATE POLICY "Users and Admins can delete comments" ON public.comments FOR DELETE USING (
  auth.uid() = user_id OR ((SELECT role FROM public.users WHERE id = auth.uid()) = 'Admin')
);

-- Trigger to create a user profile when a new user signs up in Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, name, email, role)
  VALUES (
    new.id, 
    COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)), 
    new.email, 
    COALESCE(new.raw_user_meta_data->>'role', 'Viewer')
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Trigger to update updated_at on posts
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER update_posts_updated_at
  BEFORE UPDATE ON public.posts
  FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

-- Set up storage for blog images
INSERT INTO storage.buckets (id, name, public) VALUES ('blog-images', 'blog-images', true) ON CONFLICT DO NOTHING;

-- Storage policies
DROP POLICY IF EXISTS "Blog images are publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Authors and Admins can upload images" ON storage.objects;

CREATE POLICY "Blog images are publicly accessible" ON storage.objects FOR SELECT USING (bucket_id = 'blog-images');
CREATE POLICY "Authors and Admins can upload images" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'blog-images' AND 
  auth.uid() IS NOT NULL AND 
  ((SELECT role FROM public.users WHERE id = auth.uid()) IN ('Author', 'Admin'))
);
