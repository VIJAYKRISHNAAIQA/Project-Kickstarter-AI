import React, { useState, FormEvent } from 'react';
import AuthLayout from '../components/AuthLayout';
import Spinner from '../components/Spinner';

interface RegisterPageProps {
    onRegister: (name: string, email: string, password: string) => Promise<boolean>;
    onSwitchToLogin: () => void;
    error: string | null;
}

const RegisterPage: React.FC<RegisterPageProps> = ({ onRegister, onSwitchToLogin, error }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [formError, setFormError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const validateForm = () => {
        if (!name.trim() || !email.trim() || !password.trim()) {
            setFormError('All fields are required.');
            return false;
        }
        if (!/\S+@\S+\.\S+/.test(email)) {
            setFormError('Please enter a valid email address.');
            return false;
        }
        if (password.length < 8) {
            setFormError('Password must be at least 8 characters long.');
            return false;
        }
        if (password !== confirmPassword) {
            setFormError('Passwords do not match.');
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
        await onRegister(name, email, password);
        setIsLoading(false);
    };

    return (
        <AuthLayout title="Create a new account">
            <form onSubmit={handleSubmit} className="space-y-4">
                {(error || formError) && (
                    <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-md text-sm">
                        {error || formError}
                    </div>
                )}
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-1">
                        Full Name
                    </label>
                    <input
                        id="name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-slate-900/70 border border-slate-600 rounded-md p-3 text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"
                        placeholder="John Doe"
                    />
                </div>
                 <div>
                    <label htmlFor="email-register" className="block text-sm font-medium text-slate-300 mb-1">
                        Email Address
                    </label>
                    <input
                        id="email-register"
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
                    <label htmlFor="password-register" className="block text-sm font-medium text-slate-300 mb-1">
                        Password
                    </label>
                    <input
                        id="password-register"
                        name="password"
                        type="password"
                        autoComplete="new-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-slate-900/70 border border-slate-600 rounded-md p-3 text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"
                        placeholder="Minimum 8 characters"
                    />
                </div>
                 <div>
                    <label htmlFor="confirm-password"  className="block text-sm font-medium text-slate-300 mb-1">
                        Confirm Password
                    </label>
                    <input
                        id="confirm-password"
                        name="confirmPassword"
                        type="password"
                        autoComplete="new-password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full bg-slate-900/70 border border-slate-600 rounded-md p-3 text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"
                        placeholder="••••••••"
                    />
                </div>
                <div className="pt-2">
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-sky-600 hover:bg-sky-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition duration-300 flex items-center justify-center"
                    >
                        {isLoading ? <Spinner /> : 'Create Account'}
                    </button>
                </div>
                 <div className="text-center">
                    <p className="text-sm text-slate-400">
                        Already have an account?{' '}
                        <button type="button" onClick={onSwitchToLogin} className="font-medium text-sky-400 hover:text-sky-300">
                           Log in
                        </button>
                    </p>
                </div>
            </form>
        </AuthLayout>
    );
};

export default RegisterPage;
