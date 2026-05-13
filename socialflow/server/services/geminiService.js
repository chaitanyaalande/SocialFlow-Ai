const https = require('https');

const callGroq = (messages, maxTokens = 2000) => {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages,
      max_tokens: maxTokens,
      temperature: 0.7,
    });

    const options = {
      hostname: 'api.groq.com',
      path: '/openai/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Length': Buffer.byteLength(body),
      },
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.error) {
            reject(new Error(parsed.error.message || JSON.stringify(parsed.error)));
          } else {
            resolve(parsed.choices[0].message.content);
          }
        } catch (e) {
          reject(new Error('Failed to parse Groq response'));
        }
      });
    });

    req.on('error', reject);
    req.write(body);
    req.end();
  });
};

/**
 * Safely parse JSON from LLM output — handles unescaped newlines/tabs/control chars
 */
const safeParse = (text) => {
  // Strip markdown fences
  let clean = text.replace(/```json\n?/gi, '').replace(/```\n?/g, '').trim();

  // Extract the outermost JSON object
  const start = clean.indexOf('{');
  const end = clean.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('No JSON object found in response');
  clean = clean.slice(start, end + 1);

  // First try direct parse
  try {
    return JSON.parse(clean);
  } catch (_) {}

  // Fix unescaped control characters inside JSON string values
  // Replace literal newlines/tabs/carriage returns inside strings with escaped versions
  const fixed = clean
    .replace(/\r\n/g, '\\n')
    .replace(/\r/g, '\\n')
    .replace(/\n/g, '\\n')
    .replace(/\t/g, '\\t')
    // Fix double-escaped (over-escaped) sequences that may result
    .replace(/\\\\n/g, '\\n')
    .replace(/\\\\t/g, '\\t');

  try {
    return JSON.parse(fixed);
  } catch (_) {}

  // Last resort: use a regex-based approach to fix only newlines inside string values
  const repaired = clean.replace(
    /"((?:[^"\\]|\\.)*)"/g,
    (match, inner) => {
      const escaped = inner
        .replace(/\n/g, '\\n')
        .replace(/\r/g, '\\r')
        .replace(/\t/g, '\\t');
      return `"${escaped}"`;
    }
  );

  return JSON.parse(repaired);
};

const generateSocialContent = async ({ brand, industry, audience, platform, tone, contentType, additionalContext }) => {
  const systemPrompt = `You are a social media content expert. Return ONLY a valid JSON object. Do not use actual newlines inside JSON string values — use the escaped \\n sequence instead. No markdown, no backticks, no text outside the JSON.`;

  const userPrompt = `Generate content for:
Brand: ${brand}
Industry: ${industry}
Audience: ${audience || 'general audience'}
Platform: ${platform}
Tone: ${tone}
Type: ${contentType}
Context: ${additionalContext || 'none'}

Return ONLY this JSON. Use \\n for line breaks inside strings, never real newlines inside strings:
{
  "captions": [
    {"text": "Caption 1 with emojis and CTA", "engagement": "High"},
    {"text": "Caption 2 with different hook", "engagement": "Very High"}
  ],
  "hashtags": ["#Tag1","#Tag2","#Tag3","#Tag4","#Tag5","#Tag6","#Tag7","#Tag8","#Tag9","#Tag10","#Tag11","#Tag12"],
  "threads": [
    "1/ Opening hook that grabs attention",
    "2/ Surprising insight or data point",
    "3/ Real example or case study",
    "4/ Actionable tip for today",
    "5/ CTA to follow share or comment"
  ],
  "campaigns": [
    {"title": "Campaign Name", "desc": "Strategy in 2-3 sentences with target and outcome", "pillars": ["Pillar1","Pillar2","Pillar3"]},
    {"title": "Alt Campaign", "desc": "Different angle for another segment", "pillars": ["PillarA","PillarB","PillarC"]}
  ],
  "carousel": [
    "Slide 1: Hook\\n\\nOpening that stops the scroll",
    "Slide 2: Problem\\n\\nPain point they face",
    "Slide 3: Solution\\n\\nYour unique answer",
    "Slide 4: Proof\\n\\nStats and results",
    "Slide 5: CTA\\n\\nClear next step"
  ]
}`;

  try {
    const text = await callGroq([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ]);

    const parsed = safeParse(text);
    if (!Array.isArray(parsed.captions)) parsed.captions = [];
    if (!Array.isArray(parsed.hashtags)) parsed.hashtags = [];
    if (!Array.isArray(parsed.threads)) parsed.threads = [];
    if (!Array.isArray(parsed.campaigns)) parsed.campaigns = [];
    if (!Array.isArray(parsed.carousel)) parsed.carousel = [];

    return { success: true, data: parsed };
  } catch (error) {
    console.error('Groq error:', error.message);
    return { success: false, error: error.message };
  }
};

const regenerateContent = async ({ type, brief, previousContent }) => {
  const prompt = `Regenerate a fresh ${type} for brand: ${brief?.brand || 'brand'}, platform: ${brief?.platform || 'instagram'}, tone: ${brief?.tone || 'professional'}.
Previous content to avoid: ${previousContent}
Return ONLY the raw text. No JSON, no explanation.`;

  try {
    const text = await callGroq([
      { role: 'system', content: 'You are an expert social media copywriter. Return only the content text.' },
      { role: 'user', content: prompt },
    ], 500);
    return { success: true, data: text.trim() };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

const generateImagePrompt = async ({ prompt, style, platform }) => {
  const p = `Enhance this image prompt for a ${style} ${platform} marketing visual: "${prompt}". Return ONLY 2-3 descriptive sentences about lighting, composition, mood, and style.`;

  try {
    const text = await callGroq([
      { role: 'system', content: 'You are an expert at writing image generation prompts.' },
      { role: 'user', content: p },
    ], 200);
    return { success: true, data: text.trim() };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

module.exports = { generateSocialContent, regenerateContent, generateImagePrompt };
