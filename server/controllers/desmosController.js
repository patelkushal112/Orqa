// controllers/desmosController.js
export const getDesmosApiKey = (req, res) => {
    // Retrieve the API key from server-side environment variables
    // Ensure you have DESMOS_API_KEY=your_key_here in your server's .env file
    const desmosApiKey = process.env.DESMOS_API_KEY;

    if (desmosApiKey) {
        res.json({ apiKey: desmosApiKey });
    } else {
        // Log an error on the server side if the key is missing
        console.error("DESMOS_API_KEY is not set in server environment variables!");
        res.status(500).json({ message: "Desmos API Key is not configured on the server." });
    }
};