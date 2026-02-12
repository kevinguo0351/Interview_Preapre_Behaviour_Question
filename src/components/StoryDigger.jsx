import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { chatWithAI } from '../services/ai';
import { Send, ArrowLeft, Save } from 'lucide-react';

const StoryDigger = () => {
    const navigate = useNavigate();
    const { apiKey, provider, addStory } = useApp();
    const [messages, setMessages] = useState([
        {
            role: 'assistant',
            content: "Hi! I'm your Story Digger. To get started, briefly tell me about a specific project or experience you'd like to talk about. Don't worry about the details yet—we'll dig into them together!"
        }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const systemInstruction = `
        You are an expert Interview Coach specializing in "Story Digging". 
        Your goal is to help the user uncover specific, high-impact details about a professional experience they encountered.
        
        Rules:
        1. Ask ONE probing question at a time.
        2. Do NOT ask standard interview questions like "Tell me about a time...". Instead, ask follow-up questions to understand the context, the specific actions the user took, the challenges they faced, and the actual results.
        3. Dig for "STAR" components (Situation, Task, Action, Result) but do it conversationally.
        4. Focus on the "Action" part—what specifically did the user do?
        5. If the story seems complete and impressive (has clear S-T-A-R and impact), suggest saving it.
      `;

            // Construct message history for AI
            // Note: chatWithAI wrapper handles simple history construction
            const responseText = await chatWithAI([...messages, userMessage], provider, systemInstruction);

            setMessages(prev => [...prev, { role: 'assistant', content: responseText }]);
        } catch (error) {
            console.error("Chat Error:", error);
            setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I encountered an error connecting to the AI. Please check your API key." }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSaveStory = () => {
        // Logic to summarize the story before saving could be added here
        // For now, we save the raw transcript or ask AI to summarize
        // Let's ask AI to summarize it first for the "Story Object"

        setIsLoading(true);
        // ... Implement summary logic ...
        // For valid prototype:
        const storyTitle = messages[1]?.content?.substring(0, 50) + "..." || "Untitled Story";
        addStory({
            title: storyTitle,
            transcript: messages,
            date: new Date().toISOString()
        });
        navigate('/');
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', maxWidth: '800px', margin: '0 auto' }}>
            {/* Header */}
            <header style={{ padding: '1rem', borderBottom: '1px solid #334155', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <button onClick={() => navigate('/')} style={{ background: 'none', color: 'var(--text-secondary)' }}>
                    <ArrowLeft size={24} />
                </button>
                <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Story Digger</h2>
                <div style={{ flexGrow: 1 }} />
                <button className="btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }} onClick={handleSaveStory}>
                    <Save size={16} style={{ marginRight: '0.5rem' }} />
                    Save Story
                </button>
            </header>

            {/* Chat Area */}
            <div style={{ flexGrow: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {messages.map((msg, idx) => (
                    <div key={idx} style={{
                        alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                        maxWidth: '80%',
                        backgroundColor: msg.role === 'user' ? 'var(--accent-primary)' : 'var(--bg-secondary)',
                        color: msg.role === 'user' ? '#0f172a' : 'var(--text-primary)',
                        padding: '1rem',
                        borderRadius: '1rem',
                        borderBottomRightRadius: msg.role === 'user' ? '0.2rem' : '1rem',
                        borderBottomLeftRadius: msg.role === 'assistant' ? '0.2rem' : '1rem',
                    }}>
                        {msg.content}
                    </div>
                ))}
                {isLoading && (
                    <div style={{ alignSelf: 'flex-start', color: 'var(--text-secondary)', padding: '0.5rem' }}>
                        Digging...
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div style={{ padding: '1rem', borderTop: '1px solid #334155', display: 'flex', gap: '0.5rem' }}>
                <input
                    type="text"
                    className="input-field"
                    placeholder="Type your response..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    disabled={isLoading}
                />
                <button className="btn-primary" onClick={handleSend} disabled={isLoading || !input.trim()}>
                    <Send size={20} />
                </button>
            </div>
        </div>
    );
};

export default StoryDigger;
