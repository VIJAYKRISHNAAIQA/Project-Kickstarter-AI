import { useState, useEffect, useCallback } from 'react';
import { User } from '../types';

const USERS_STORAGE_KEY = 'aiProjectPlannerUsers';
const SESSION_STORAGE_KEY = 'aiProjectPlannerSession';

// In a real app, this would be an API call. For this demo, we use localStorage.
const getStoredUsers = (): User[] => {
    try {
        const users = localStorage.getItem(USERS_STORAGE_KEY);
        if (users) {
            return JSON.parse(users);
        }
        // Seed with a demo user if none exist
        const demoUser = {
            id: 'demo-user',
            name: 'Demo User',
            email: 'demo@example.com',
            // NOTE: Storing passwords in plaintext is insecure. This is for demonstration only.
            // In a real application, passwords should be securely hashed on the server.
            password: 'password123' 
        };
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([demoUser]));
        return [demoUser];
    } catch (error) {
        console.error("Failed to retrieve users from localStorage", error);
        return [];
    }
};

const useAuth = () => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        try {
            const session = localStorage.getItem(SESSION_STORAGE_KEY);
            if (session) {
                const loggedInUser: User = JSON.parse(session);
                // In a real app, you would validate the session token with the server here.
                setUser(loggedInUser);
            }
        } catch (e) {
            console.error("Failed to parse session data", e);
            localStorage.removeItem(SESSION_STORAGE_KEY);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const login = useCallback(async (email: string, password: string): Promise<boolean> => {
        setError(null);
        // Simulate network delay for better UX
        await new Promise(res => setTimeout(res, 500));

        const users = getStoredUsers();
        const foundUser = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
        
        if (foundUser) {
            // In a real app, you'd get a session token from the server.
            const userSession = { ...foundUser };
            delete userSession.password; // Do not store password in session
            localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(userSession));
            setUser(userSession);
            return true;
        } else {
            setError("Invalid email or password.");
            return false;
        }
    }, []);

    const register = useCallback(async (name: string, email: string, password: string): Promise<boolean> => {
        setError(null);
        await new Promise(res => setTimeout(res, 500));

        const users = getStoredUsers();
        if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
            setError("An account with this email already exists.");
            return false;
        }

        const newUser: User = {
            id: self.crypto.randomUUID(),
            name,
            email,
            password // Again, insecure for demo purposes only.
        };

        const updatedUsers = [...users, newUser];
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedUsers));
        
        // Automatically log the user in after registration
        const userSession = { ...newUser };
        delete userSession.password;
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(userSession));
        setUser(userSession);
        return true;
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem(SESSION_STORAGE_KEY);
        setUser(null);
    }, []);

    return { user, login, register, logout, isLoading, error, setError };
};

/*
    TESTING STRATEGY FOR THIS HOOK:
    - Use a testing library like React Testing Library (@testing-library/react-hooks or @testing-library/react).
    - Mock localStorage: Before each test, mock the `getItem`, `setItem`, and `removeItem` methods of `localStorage`.
    - Test initial state: Verify `isLoading` is true initially, then false, and `user` is null if no session exists.
    - Test session loading: Set a mock session in `localStorage` and verify the hook correctly loads the user.
    - Test login:
        - Mock users in `localStorage`.
        - Test successful login: Call `login` with correct credentials and assert that `user` state is updated and session is stored.
        - Test failed login: Call `login` with incorrect credentials and assert that `error` state is set and `user` remains null.
    - Test registration:
        - Test successful registration: Call `register` with new credentials, assert `user` is updated, session is stored, and the new user is added to `localStorage`.
        - Test registration with existing email: Call `register` with an email that's already in use and assert that `error` is set.
    - Test logout: Call `logout` and assert that `user` becomes null and the session is removed from `localStorage`.
*/

export default useAuth;
