import React, { createContext, useState, useEffect, useContext } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
    const [apiKey, setApiKey] = useState(localStorage.getItem("deepseek_api_key") || import.meta.env.VITE_DEEPSEEK_API_KEY || "");
    const [provider, setProvider] = useState("deepseek"); // 'gemini' or 'deepseek'
    const [stories, setStories] = useState(() => {
        const saved = localStorage.getItem("bq_stories");
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem("bq_stories", JSON.stringify(stories));
    }, [stories]);

    const addStory = (story) => {
        setStories(prev => [...prev, { id: Date.now(), ...story }]);
    };

    const updateApiKey = (key, providerName) => {
        setApiKey(key);
        setProvider(providerName);
        if (providerName === "gemini") localStorage.setItem("gemini_api_key", key);
        if (providerName === "deepseek") localStorage.setItem("deepseek_api_key", key);
    };

    return (
        <AppContext.Provider value={{ apiKey, provider, updateApiKey, stories, addStory }}>
            {children}
        </AppContext.Provider>
    );
};

export const useApp = () => useContext(AppContext);
