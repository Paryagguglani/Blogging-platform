import { GoogleGenerativeAI } from '@google/generative-ai'

// Initialize the Google Generative AI with the API key from environment
const GOOGLE_AI_API_KEY = 'AIzaSyBWK0x-Nov136ZLcrFV-GFHIriESrzt3JU'
const genAI = new GoogleGenerativeAI(GOOGLE_AI_API_KEY)

export async function generateSummary(title: string, body: string): Promise<string> {

  try {
    // Use the gemini-1.5-flash model for fast text generation
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

    const prompt = `
      Please provide a concise summary (around 400 words) for the following blog post.
      
      Title: ${title}
      
      Content:
      ${body}
    `

    const result = await model.generateContent(prompt)
    const response = await result.response
    return response.text()
  } catch (error) {
    console.error('Error generating summary:', error)
    return 'Failed to generate summary. Please try again later.'
  }
}
