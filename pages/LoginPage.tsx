import React, { useState, FormEvent } from 'react';
import AuthLayout from '../components/AuthLayout';
import Spinner from '../components/Spinner';

interface LoginPageProps {
    onLogin: (email: string, password: string) => Promise<boolean>;
    onSwitchToRegister: () => void;
    error: string | null;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onSwitchToRegister, error }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [formError, setFormError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const validateForm = () => {
        if (!email.trim() || !password.trim()) {
            setFormError('Both email and password are required.');
            return false;
        }
        if (!/\S+@\S+\.\S+/.test(email)) {
            setFormError('Please enter a valid email address.');
            return false;
        }
        setFormError('');
        return true;
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!validateForm()) {
            return;
        }
        setIsLoading(true);
        await onLogin(email, password);
        setIsLoading(false);
    };
    
    const handleAutoFill = () => {
        setEmail('demo@example.com');
        setPassword('password123');
        setFormError('');
    };

    return (
        <AuthLayout title="Log in to your account">
            <form onSubmit={handleSubmit} className="space-y-6">
                {(error || formError) && (
                    <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-md text-sm">
                        {error || formError}
                    </div>
                )}
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-1">
                        Email Address
                    </label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-slate-900/70 border border-slate-600 rounded-md p-3 text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"
                        placeholder="you@example.com"
                    />
                </div>
                <div>
                    <label htmlFor="password"  className="block text-sm font-medium text-slate-300 mb-1">
                        Password
                    </label>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-slate-900/70 border border-slate-600 rounded-md p-3 text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"
                        placeholder="••••••••"
                    />
                </div>
                
                <div className="flex items-center justify-between gap-4">
                     <button
                        type="button"
                        onClick={handleAutoFill}
                        className="w-full bg-slate-700 hover:bg-slate-600 text-white font-medium py-3 px-4 rounded-lg transition duration-300 text-sm"
                    >
                        Auto Fill Demo
                    </button>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-sky-600 hover:bg-sky-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition duration-300 flex items-center justify-center"
                    >
                        {isLoading ? <Spinner /> : 'Log In'}
                    </button>
                </div>
                 <div className="text-center">
                    <p className="text-sm text-slate-400">
                        Don't have an account?{' '}
                        <button type="button" onClick={onSwitchToRegister} className="font-medium text-sky-400 hover:text-sky-300">
                            Sign up
                        </button>
                    </p>
                </div>
            </form>
        </AuthLayout>
    );
};

export default LoginPage;
