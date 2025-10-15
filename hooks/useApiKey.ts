import { useState, useEffect, useCallback } from 'react';
import { getApiKey, saveApiKey as saveKeyToStorage } from '../services/apiKeyService';
import { resetAiClient } from '../services/geminiService';

export const useApiKey = () => {
    const [apiKey, setApiKey] = useState<string | null>(null);
    const [isKeySet, setIsKeySet] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        const key = getApiKey();
        if (key) {
            setApiKey(key);
            setIsKeySet(true);
        } else {
            setIsKeySet(false);
        }
    }, []);

    const saveApiKey = useCallback((newKey: string) => {
        if (!newKey.trim()) return;
        saveKeyToStorage(newKey);
        resetAiClient(); // Reset the Gemini client to use the new key on next call
        setApiKey(newKey);
        setIsKeySet(true);
        setIsModalOpen(false);
    }, []);

    return {
        apiKey,
        isKeySet,
        isModalOpen,
        setIsModalOpen,
        saveApiKey,
    };
};
