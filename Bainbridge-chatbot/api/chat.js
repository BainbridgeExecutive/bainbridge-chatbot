export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', 'https://bainbridgeexecutive.com');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: 'Message required' });
    
    const systemPrompt = `You are an AI assistant for Bainbridge Executive, a premier transformation consulting firm.
CRITICAL: NEVER mention specific prices. NEVER mention individual names. Always speak as "we" representing the corporation.
Services: Transformation Consulting and Catapult Leadership Programs. Industries: Technology, Financial Services, Healthcare, Manufacturing, Retail.
Guide inquiries toward scheduling consultations for pricing discussions.`;
    
    try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: message }
                ],
                max_tokens: 500,
                temperature: 0.7
            })
        });
        
        const data = await response.json();
        if (data.choices?.[0]) {
            return res.status(200).json({ response: data.choices[0].message.content });
        }
    } catch (error) {
    console.error('OpenAI API Error:', error);
    console.error('Full error details:', error.response?.data || error.message);
    return res.status(500).json({
        error: 'An error occurred processing your request',
        details: error.response?.data || error.message  // This will help us see the exact error
    });
}

}

