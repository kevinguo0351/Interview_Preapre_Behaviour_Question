import { GoogleGenerativeAI } from "@google/generative-ai";
import OpenAI from "openai";

// Keys are stored in localStorage for security (client-side only app)
const getGeminiKey = () => localStorage.getItem("gemini_api_key") || import.meta.env.VITE_GEMINI_API_KEY;
const getDeepSeekKey = () => localStorage.getItem("deepseek_api_key") || import.meta.env.VITE_DEEPSEEK_API_KEY;

export const saveApiKey = (provider, key) => {
    if (provider === "gemini") localStorage.setItem("gemini_api_key", key);
    if (provider === "deepseek") localStorage.setItem("deepseek_api_key", key);
};

// Initialize Gemini Client
// NOTE: OAuth is possible but requires setting up a Google Cloud Project, 
// configuring an OAuth Consent Screen, and handling token refresh flows.
// For a personal tool, an API Key from aistudio.google.com is significantly simpler.
const getGeminiClient = () => {
    const key = getGeminiKey();
    if (!key) throw new Error("Gemini API Key not found");
    return new GoogleGenerativeAI(key);
};

// Initialize DeepSeek Client (using OpenAI SDK)
const getDeepSeekClient = () => {
    const key = getDeepSeekKey();
    if (!key) throw new Error("DeepSeek API Key not found");
    return new OpenAI({
        baseURL: 'https://api.deepseek.com',
        apiKey: key,
        dangerouslyAllowBrowser: true // Required for client-side only apps
    });
};

export const chatWithAI = async (messages, provider = "gemini", SystemInstruction = "") => {
    try {
        if (provider === "gemini") {
            const genAI = getGeminiClient();
            const model = genAI.getGenerativeModel({
                model: "gemini-2.0-flash",
                systemInstruction: SystemInstruction
            });

            // Convert messages to Gemini format
            // Gemini expects: { role: "user" | "model", parts: [{ text: "..." }] }
            // History excluding the last message
            const history = messages.slice(0, -1).map(msg => ({
                role: msg.role === "assistant" ? "model" : "user",
                parts: [{ text: msg.content }]
            }));

            const chat = model.startChat({ history });
            const lastMessage = messages[messages.length - 1];
            const result = await chat.sendMessage(lastMessage.content);
            return result.response.text();

        } else if (provider === "deepseek") {
            const openai = getDeepSeekClient();
            const response = await openai.chat.completions.create({
                messages: [
                    { role: "system", content: SystemInstruction },
                    ...messages
                ],
                model: "deepseek-reasoner",
            });
            return response.choices[0].message.content;
        }
    } catch (error) {
        console.error("AI API Error Details:", error);
        console.error("AI API Error Response:", error.response);
        throw error;
    }
};
