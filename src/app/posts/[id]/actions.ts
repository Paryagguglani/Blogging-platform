'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function addComment(formData: FormData) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    throw new Error('You must be logged in to comment')
  }

  const post_id = formData.get('post_id') as string
  const comment_text = formData.get('comment_text') as string

  const { error } = await supabase
    .from('comments')
    .insert({
      post_id,
      user_id: user.id,
      comment_text,
    })

  if (error) {
    console.error('Error adding comment:', error)
    throw new Error('Could not add comment')
  }

  revalidatePath(`/posts/${post_id}`)
}
