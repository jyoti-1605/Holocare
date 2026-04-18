import { GoogleGenerativeAI } from '@google/generative-ai';
import 'dotenv/config';

async function run() {
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
    const data = await response.json();
    const names = data.models.map(m => m.name);
    console.log("Filtered models:");
    console.log(names.filter(n => n.includes('flash') || n.includes('pro')));
  } catch (error) {
    console.error("Fetch error:", error);
  }
}
run();
