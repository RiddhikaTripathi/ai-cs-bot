import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // make sure this is in your .env
});

export async function queryLLM(userMessage) {
  try {
    const response = await client.chat.completions.create({
      model: 'gpt-3.5-turbo', // or gpt-4 if available
      messages: [
        { role: 'system', content: 'You are a helpful customer support assistant.' },
        { role: 'user', content: userMessage },
      ],
      temperature: 0.7,
      max_tokens: 150,
    });

    const text = response.choices[0].message.content.trim();
    return { text, raw: response };
  } catch (err) {
    console.error('LLM Error:', err);
    return { text: "Sorry, I'm having trouble responding right now.", raw: err };
  }
}
