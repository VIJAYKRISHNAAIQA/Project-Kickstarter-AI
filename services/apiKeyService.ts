export const API_KEY_STORAGE_KEY = 'geminiApiKey';

export const saveApiKey = (apiKey: string): void => {
    try {
        localStorage.setItem(API_KEY_STORAGE_KEY, apiKey);
    } catch (error) {
        console.error("Could not save API key to localStorage", error);
        alert("Could not save API key. Your browser might be in private mode or has storage disabled.");
    }
};

export const getApiKey = (): string | null => {
    try {
        return localStorage.getItem(API_KEY_STORAGE_KEY);
    } catch (error) {
        console.error("Could not retrieve API key from localStorage", error);
        return null;
    }
};

export const clearApiKey = (): void => {
    try {
        localStorage.removeItem(API_KEY_STORAGE_KEY);
    } catch (error) {
        console.error("Could not remove API key from localStorage", error);
    }
};
