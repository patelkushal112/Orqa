import axios from 'axios';
import dotenv from 'dotenv';
import { PassThrough } from 'stream';
import { createInterface } from 'readline';

dotenv.config({ path: `.env.${process.env.NODE_ENV || 'development'}` });

export const generateGraphEquations = async (req, res) => {
    // Set headers for streaming
    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Transfer-Encoding', 'chunked');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    try {
        const { question } = req.body;

        if (!question) {
            res.status(400).write('Error: Question is required.');
            res.end();
            return;
        }

        const geminiApiKey = process.env.GEMINI_API_KEY;
        if (!geminiApiKey) {
            console.error('Error: GEMINI_API_KEY is not set.');
            res.status(500).write('Error: API key configuration error.');
            res.end();
            return;
        }

        // Send a POST request to the Gemini API
        const geminiResponse = await axios.post(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:streamGenerateContent?alt=sse&key=${geminiApiKey}`,
            {
                "system_instruction": {
                    "parts": [
                        {
                            "text": `Act as a math assistant. Given a question, return an array of equations in LaTeX format that would be helpful to plot on Desmos. Respond in JSON format.
CRITICAL: All LaTeX strings in the JSON response must have their backslashes properly escaped. For example, a single backslash \\ should be written as a double backslash \\\\.
                                {
                                    "equations": [
                                        "y = x^2",
                                        "y = \\\\sin(x)"
                                    ]
                                }
                                If the question relates to derivatives, provide the original function, the derivative, and an animation of the tangent line similar to as shown below:
                                {
                                    "equations": [
                                        "f(x) = x^3 - 4x",
                                        "(a,f(a))",
                                        "h(x) = g(a)x + (f(a) - g(a)a)",
                                        "(a,g(a))",
                                        "g(x) = \\\\frac{d}{dx}f(x)"
                                    ]
                                }
                                If the question relates to integrals, provide the original function from the question as shown below:
                                {
                                    "equations": [
                                        "f(x) = x^3 - 4x"
                                    ]
                                }`
                        }
                    ]
                },
                "contents": [
                    {
                        "role": "user",
                        "parts": [{ "text": question }]
                    }
                ]
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                },
                responseType: 'stream'
            }
        );

        // Handle the streaming response
        const geminiStream = geminiResponse.data;

        const rl = createInterface({
            input: geminiStream,
            output: new PassThrough(),
            crlfDelay: Infinity
        });

        let responseBuffer = '';

        rl.on('line', (line) => {
            if (line.startsWith('data: ')) {
                const jsonString = line.substring(6).trim();
                if (jsonString === '[{}]' || jsonString === '') {
                    return;
                }
                try {
                    const data = JSON.parse(jsonString);
                    const textPart = data?.candidates?.[0]?.content?.parts?.[0]?.text;
                    if (textPart) {
                        responseBuffer += textPart;
                    }
                } catch (e) {
                    console.error('Error parsing SSE data chunk:', e, 'Chunk:', line);
                }
            }
        });

        rl.on('close', () => {
            let cleanedResponse = responseBuffer.trim();
            cleanedResponse = cleanedResponse.replace(/^```(?:json)?/, '').replace(/```$/, '').trim();

            try {
                const parsedResponse = JSON.parse(cleanedResponse);
                const equations = parsedResponse?.equations;

                if (equations && Array.isArray(equations)) {
                    if (question.toLowerCase().includes('integra')) {
                        const integralEquations = [
                            "\\int_{a}^{b}f\\left(x\\right)dx",
                            "a = -2",
                            "b = 2",
                            "(a, f(a))",
                            "(b, f(b))",
                            "(b, 0)",
                            "(a, 0)",
                            "x=a\\left\\{\\min\\left(0,f\\left(a\\right)\\right)\\le y\\le\\max\\left(0,f\\left(a\\right)\\right)\\right\\}",
                            "x=b\\left\\{\\min\\left(0,f\\left(b\\right)\\right)\\le y\\le\\max\\left(0,f\\left(b\\right)\\right)\\right\\}",
                            "\\min\\left(0,f\\left(x\\right)\\right)\\le y\\le\\max\\left(0,f\\left(x\\right)\\right)\\left\\{a\\le x\\le b\\right\\}"
                        ];
                        equations.push(...integralEquations);
                    }
                    res.status(200).json({ equations });
                } else {
                    res.status(500).json({ error: 'Invalid response from Gemini API.' });
                }
            } catch (e) {
                console.error('Error parsing final response:', e);
                res.status(500).json({ error: 'Unable to process your request. Please try again.' });
            }
        });

        geminiStream.on('error', (err) => {
            console.error('Error from Gemini stream:', err);
            if (!res.headersSent) {
                res.status(500).setHeader('Content-Type', 'text/plain');
            }
            res.write(`\n\nError: Unable to get a response. Please try again.`);
            res.end();
        });

    } catch (error) {
        console.error('Error initiating Gemini API request:', error.message);
        if (!res.headersSent) {
            res.status(500).setHeader('Content-Type', 'text/plain');
        }
        res.write(`\n\nError: Unable to start the conversation. Please try again.`);
        res.end();
    }
};