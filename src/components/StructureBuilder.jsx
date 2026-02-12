import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { chatWithAI } from '../services/ai';
import { ArrowLeft, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';

const CATEGORIES = ["Leadership", "Conflict", "Failure", "Challenge", "Success"];

const StructureBuilder = () => {
    const navigate = useNavigate();
    const { stories, apiKey, provider } = useApp();
    const [classifications, setClassifications] = useState({});
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    useEffect(() => {
        // Load existing classifications if saved in story (future enhancement)
        // For now, we analyze on load if not present, or user triggers it
    }, [stories]);

    const analyzeStories = async () => {
        setIsAnalyzing(true);
        const newClassifications = { ...classifications };

        try {
            for (const story of stories) {
                if (newClassifications[story.id]) continue; // Skip if already analyzed

                const transcriptText = story.transcript
                    .map(msg => `${msg.role}: ${msg.content}`)
                    .join('\n');

                const systemInstruction = `
          You are an expert Interview Coach. Classify the following story into one or more of these categories: ${CATEGORIES.join(', ')}.
          Return ONLY the category names as a comma-separated list. If none fit well, return "Unclassified".
        `;

                const result = await chatWithAI([{ role: 'user', content: transcriptText }], provider, systemInstruction);
                newClassifications[story.id] = result.split(',').map(s => s.trim());
            }
            setClassifications(newClassifications);
        } catch (error) {
            console.error("Analysis Error:", error);
            alert("Failed to analyze stories. Check API Key.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const getStoriesForCategory = (category) => {
        return stories.filter(story =>
            classifications[story.id]?.includes(category)
        );
    };

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
            <header style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <button onClick={() => navigate('/')} style={{ background: 'none', color: 'var(--text-secondary)' }}>
                    <ArrowLeft size={24} />
                </button>
                <h1>Structure Builder</h1>
                <div style={{ flexGrow: 1 }} />
                <button className="btn-secondary" onClick={analyzeStories} disabled={isAnalyzing || stories.length === 0}>
                    {isAnalyzing ? <RefreshCw className="spin" size={16} /> : <RefreshCw size={16} />}
                    {isAnalyzing ? " Analyzing..." : " Analyze Stories"}
                </button>
            </header>

            <div style={{ display: 'grid', gap: '1.5rem' }}>
                {CATEGORIES.map(category => {
                    const matchedStories = getStoriesForCategory(category);
                    const hasStories = matchedStories.length > 0;

                    return (
                        <div key={category} className="card" style={{ borderLeft: `4px solid ${hasStories ? 'var(--accent-primary)' : '#ef4444'}` }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                <h3 style={{ margin: 0 }}>{category}</h3>
                                {hasStories ? (
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-secondary)' }}>
                                        <CheckCircle size={16} /> {matchedStories.length} Story(s)
                                    </span>
                                ) : (
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ef4444' }}>
                                        <AlertCircle size={16} /> Missing
                                    </span>
                                )}
                            </div>

                            {hasStories ? (
                                <ul style={{ paddingLeft: '1.5rem', color: 'var(--text-secondary)' }}>
                                    {matchedStories.map(story => (
                                        <li key={story.id}>{story.title}</li>
                                    ))}
                                </ul>
                            ) : (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                        You don't have a story for this category yet.
                                    </p>
                                    <button
                                        className="btn-primary"
                                        style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                                        onClick={() => navigate('/story-digger')}
                                    >
                                        Dig for {category}
                                    </button>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default StructureBuilder;
