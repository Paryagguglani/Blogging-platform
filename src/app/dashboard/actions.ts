'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function deletePost(formData: FormData) {
  const supabase = await createClient()

  // Verify Admin role
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { data: userData } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!userData || userData.role !== 'Admin') {
    throw new Error('Unauthorized')
  }

  const id = formData.get('id') as string

  const { error } = await supabase
    .from('posts')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting post:', error)
    throw new Error('Could not delete post')
  }

  revalidatePath('/')
  revalidatePath('/dashboard')
}

export async function deleteComment(formData: FormData) {
  const supabase = await createClient()

  // Verify Admin role
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { data: userData } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!userData || userData.role !== 'Admin') {
    throw new Error('Unauthorized')
  }

  const id = formData.get('id') as string

  const { data: comment } = await supabase.from('comments').select('post_id').eq('id', id).single()

  const { error } = await supabase
    .from('comments')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting comment:', error)
    throw new Error('Could not delete comment')
  }

  revalidatePath('/dashboard')
  if (comment) {
    revalidatePath(`/posts/${comment.post_id}`)
  }
}
