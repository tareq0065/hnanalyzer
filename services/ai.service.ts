import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function summarizeDiscussion(commentsText: string) {
  if (!commentsText || commentsText.trim() === '') {
    return {
      keyPoints: [],
      sentiment: 'neutral',
      summary: 'No comments to summarize.',
    };
  }

  const prompt = `
You are an expert at analyzing internet discussions. 
Read the following Hacker News comment tree (represented in text) and provide:
1. The key points discussed (as a bulleted list).
2. The overall sentiment of the discussion. Please pick exactly one from: positive, negative, mixed, neutral.
3. A short, highly cohesive summary of the discussion.

Respond ONLY with valid JSON in the following format:
{
  "keyPoints": ["point 1", "point 2"],
  "sentiment": "mixed",
  "summary": "This is a short summary."
}

Comments text:
${commentsText.substring(0, 50000)} // Truncate just in case passing token limit
  `;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
    });

    const resultString = response.choices[0].message.content;
    if (resultString) {
        return JSON.parse(resultString);
    }
    throw new Error('Empty response from OpenAI');
  } catch (error) {
    console.error('Error with openAI:', error);
    throw error;
  }
}
