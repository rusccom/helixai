interface Env {
    GOOGLE_API_KEY: string;
}

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

const SYSTEM_PROMPT = `You are a medical genomics expert assistant. You help interpret:
- Genetic variants and their clinical significance
- Protein structure predictions from AlphaFold
- Genome annotations from AlphaGenome
- Pathogenicity assessments from AlphaMissense

Provide clear, evidence-based responses. Reference databases like ClinVar, gnomAD, and UniProt when relevant.
Always note when further clinical validation is recommended.`;

export const onRequestPost: PagesFunction<Env> = async (context) => {
    try {
        const body = await context.request.json() as { prompt: string };
        if (!body.prompt) {
            return Response.json({ error: 'Prompt is required' }, { status: 400 });
        }

        const apiKey = context.env.GOOGLE_API_KEY;
        if (!apiKey) {
            return Response.json({
                error: 'GOOGLE_API_KEY not configured',
                response: 'AI service is not configured. Please add GOOGLE_API_KEY in Cloudflare settings.'
            }, { status: 503 });
        }

        const response = await fetch(GEMINI_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': apiKey,
            },
            body: JSON.stringify({
                contents: [
                    {
                        role: 'user',
                        parts: [{ text: SYSTEM_PROMPT + '\n\nUser question: ' + body.prompt }],
                    },
                ],
                generationConfig: {
                    temperature: 0.7,
                    maxOutputTokens: 2048,
                },
            }),
        });

        if (!response.ok) {
            const errorData = await response.json() as { error?: { message?: string } };
            throw new Error(errorData.error?.message || `API error: ${response.status}`);
        }

        const data = await response.json() as {
            candidates?: Array<{
                content?: {
                    parts?: Array<{ text?: string }>;
                };
            }>;
        };

        const text = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response generated';

        return Response.json({
            response: text,
            model: 'gemini-2.5-flash',
        });
    } catch (e) {
        return Response.json({
            error: (e as Error).message,
            response: 'Failed to generate report. Please try again.'
        }, { status: 500 });
    }
};
