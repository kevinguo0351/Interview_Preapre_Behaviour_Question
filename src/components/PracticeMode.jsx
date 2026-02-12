import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { chatWithAI } from '../services/ai';
import { ArrowLeft, Send, Zap, RotateCcw } from 'lucide-react';

const QUESTIONS = {
    Leadership: [
        "Tell me about a time you led a team through a difficult challenge.",
        "Describe a time you had to persuade others to your way of thinking.",
        "Tell me about a time you stepped up when no one else would."
    ],
    Conflict: [
        "Describe a conflict you had with a coworker and how you resolved it.",
        "Tell me about a time you disagreed with a manager's decision.",
        "Give an example of a time you had to deal with a difficult client."
    ],
    Failure: [
        "Tell me about a mistake you made and what you learned from it.",
        "Describe a time you failed to meet a deadline.",
        "Tell me about a decision you regret."
    ],
    Challenge: [
        "Describe a time you faced a technical challenge and how you solved it.",
        "Tell me about a time you had to learn something quickly.",
        "Describe a situation where you had to adapt to a significant change."
    ],
    Success: [
        "Tell me about your proudest professional achievement.",
        "Describe a time you went above and beyond for a customer.",
        "Tell me about a goal you set and how you achieved it."
    ]
};

const PracticeMode = () => {
    const navigate = useNavigate();
    const { provider } = useApp();
    const [category, setCategory] = useState(null);
    const [question, setQuestion] = useState(null);
    const [answer, setAnswer] = useState('');
    const [feedback, setFeedback] = useState(null);
    const [isEvaluating, setIsEvaluating] = useState(false);

    const startPractice = (cat) => {
        setCategory(cat);
        const qs = QUESTIONS[cat];
        setQuestion(qs[Math.floor(Math.random() * qs.length)]);
        setAnswer('');
        setFeedback(null);
    };

    const nextQuestion = () => {
        startPractice(category);
    };

    const handleEvaluate = async () => {
        if (!answer.trim() || isEvaluating) return;

        setIsEvaluating(true);
        const systemInstruction = `
      You are an expert Interview Coach. 
      Evaluate the user's answer to the interview question: "${question}".
      
      Provide feedback in this EXACT format:
      Score: [1-5]/5
      Twitch: [One specific, actionable "twitch" (small change) to improve the answer. max 2 sentences.]
      
      Do not provide a full rewrite. Focus on the most critical improvement (e.g., "Add a metric", "Focus more on your action").
    `;

        try {
            const result = await chatWithAI([{ role: 'user', content: answer }], provider, systemInstruction);
            setFeedback(result);
        } catch (error) {
            console.error("Evaluation Error:", error);
            setFeedback("Error getting feedback. Please check your API key.");
        } finally {
            setIsEvaluating(false);
        }
    };

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
            <header style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <button onClick={() => navigate('/')} style={{ background: 'none', color: 'var(--text-secondary)' }}>
                    <ArrowLeft size={24} />
                </button>
                <h1>Practice Mode</h1>
            </header>

            {!category ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                    {Object.keys(QUESTIONS).map(cat => (
                        <button key={cat} className="card" onClick={() => startPractice(cat)} style={{ textAlign: 'left', cursor: 'pointer', transition: 'transform 0.2s' }}>
                            <h3>{cat}</h3>
                            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Practice {cat} questions</p>
                        </button>
                    ))}
                </div>
            ) : (
                <div className="card">
                    <div style={{ marginBottom: '1.5rem' }}>
                        <span style={{
                            backgroundColor: 'var(--bg-primary)',
                            padding: '0.25rem 0.75rem',
                            borderRadius: '1rem',
                            fontSize: '0.8rem',
                            color: 'var(--accent-primary)',
                            border: '1px solid var(--accent-primary)'
                        }}>
                            {category}
                        </span>
                        <h2 style={{ marginTop: '1rem', fontSize: '1.5rem' }}>{question}</h2>
                    </div>

                    {!feedback ? (
                        <>
                            <textarea
                                className="input-field"
                                rows={6}
                                placeholder="Type your answer here..."
                                value={answer}
                                onChange={(e) => setAnswer(e.target.value)}
                                style={{ resize: 'vertical', fontFamily: 'inherit', fontSize: '1rem' }}
                                disabled={isEvaluating}
                            />
                            <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
                                <button className="btn-primary" onClick={handleEvaluate} disabled={isEvaluating || !answer.trim()}>
                                    {isEvaluating ? "Evaluating..." : "Get Feedback"} <Zap size={16} style={{ marginLeft: '0.5rem' }} />
                                </button>
                            </div>
                        </>
                    ) : (
                        <div style={{ animation: 'fadeIn 0.5s' }}>
                            <div style={{
                                backgroundColor: 'var(--bg-primary)',
                                padding: '1.5rem',
                                borderRadius: '0.5rem',
                                borderLeft: '4px solid var(--accent-secondary)',
                                marginBottom: '1.5rem'
                            }}>
                                <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Zap size={20} color="var(--accent-secondary)" /> Feedback
                                </h3>
                                <div style={{ whiteSpace: 'pre-line' }}>{feedback}</div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <button className="btn-secondary" onClick={() => setFeedback(null)}>Try Again</button>
                                <button className="btn-primary" onClick={nextQuestion}>
                                    Next Question <RotateCcw size={16} style={{ marginLeft: '0.5rem' }} />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default PracticeMode;
