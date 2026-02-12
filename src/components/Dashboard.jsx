import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const Dashboard = () => {
    const navigate = useNavigate();
    const { apiKey, updateApiKey } = useApp();

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
            <header style={{ textAlign: 'center', marginBottom: '3rem' }}>
                <h1 style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>Interview BQ Master</h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem' }}>
                    Your AI-powered companion for behavioral interview preparation.
                </p>
            </header>

            {!apiKey && (
                <div className="card" style={{ marginBottom: '2rem' }}>
                    <h2>⚠️ API Key Required</h2>
                    <p>Please enter your Gemini Pro or DeepSeek API key to continue.</p>
                    <input
                        type="password"
                        placeholder="Enter API Key"
                        className="input-field"
                        onChange={(e) => updateApiKey(e.target.value, "gemini")}
                    />
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                        Your key is stored locally in your browser and never sent to our servers.
                    </p>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
                <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <h3>🕵️‍♀️ Story Digger</h3>
                    <p style={{ color: 'var(--text-secondary)', flexGrow: 1 }}>
                        Deep dive into your past experiences to uncover compelling stories for your interviews.
                    </p>
                    <button className="btn-primary" onClick={() => navigate('/story-digger')} disabled={!apiKey}>
                        Start Digging
                    </button>
                </div>

                <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <h3>🏗️ Structure Builder</h3>
                    <p style={{ color: 'var(--text-secondary)', flexGrow: 1 }}>
                        Map your stories to common interview questions and identify gaps in your preparation.
                    </p>
                    <button className="btn-secondary" onClick={() => navigate('/structure-builder')} disabled={!apiKey}>
                        Build Structure
                    </button>
                </div>

                <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <h3>🎯 Practice Mode</h3>
                    <p style={{ color: 'var(--text-secondary)', flexGrow: 1 }}>
                        Practice answering behavioral questions with instant AI feedback.
                    </p>
                    <button className="btn-secondary" onClick={() => navigate('/practice')} disabled={!apiKey}>
                        Start Practice
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
