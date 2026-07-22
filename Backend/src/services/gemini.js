import dotenv from 'dotenv'
import { GoogleGenerativeAI } from '@google/generative-ai'

dotenv.config({ path: new URL('../../.env', import.meta.url), quiet: true })

const apiKey = process.env.GEMINI_API_KEY

if (!apiKey) {
	console.error('GEMINI_API_KEY is not set. Set GEMINI_API_KEY in your .env file')
}

const genAI = new GoogleGenerativeAI(apiKey)
const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })

export default model
