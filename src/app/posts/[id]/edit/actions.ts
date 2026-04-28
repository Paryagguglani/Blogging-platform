'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function editPost(formData: FormData) {
  const supabase = await createClient()

  // Get current user
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const id = formData.get('id') as string
  const title = formData.get('title') as string
  const body = formData.get('body') as string
  const image_url = formData.get('image_url') as string

  // Check post ownership or admin role
  const { data: post } = await supabase
    .from('posts')
    .select('author_id')
    .eq('id', id)
    .single()

  if (!post) {
    throw new Error('Post not found')
  }

  const { data: userData } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!userData || (userData.role !== 'Admin' && (userData.role !== 'Author' || post.author_id !== user.id))) {
    throw new Error('Unauthorized')
  }

  // Update DB
  const { error } = await supabase
    .from('posts')
    .update({
      title,
      body,
      image_url: image_url || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)

  if (error) {
    console.error('Error updating post:', error)
    throw new Error('Could not update post')
  }

  revalidatePath('/')
  revalidatePath(`/posts/${id}`)
  redirect(`/posts/${id}`)
}
