'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { generateSummary } from '@/utils/ai'

export async function createPost(formData: FormData) {
  const supabase = await createClient()

  // Get current user
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  // Verify role
  const { data: userData } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!userData || (userData.role !== 'Author' && userData.role !== 'Admin')) {
    throw new Error('Unauthorized')
  }

  const title = formData.get('title') as string
  const body = formData.get('body') as string
  const image_url = formData.get('image_url') as string

  // Generate AI Summary
  const summary = await generateSummary(title, body)

  // Insert into DB
  const { data: post, error } = await supabase
    .from('posts')
    .insert({
      title,
      body,
      image_url: image_url || null,
      author_id: user.id,
      summary,
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating post:', error)
    throw new Error('Could not create post')
  }

  revalidatePath('/')
  redirect(`/posts/${post.id}`)
}
