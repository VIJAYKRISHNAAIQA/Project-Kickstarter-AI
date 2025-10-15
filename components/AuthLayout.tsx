import React from 'react';

interface AuthLayoutProps {
    title: string;
    children: React.ReactNode;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ title, children }) => {
    return (
        <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center p-4 antialiased">
            <div className="w-full max-w-md">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-slate-100 tracking-tight">
                        Project Kickstarter AI
                    </h1>
                    <p className="mt-2 text-slate-400">{title}</p>
                </div>
                <div className="mt-8 bg-slate-800/50 border border-slate-700 rounded-xl shadow-lg p-6 sm:p-8">
                    {children}
                </div>
            </div>
        </div>
    );
};

export default AuthLayout;
