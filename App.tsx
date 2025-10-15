import React, { useState, useCallback, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';

// API Key and Auth imports
import { useApiKey } from './hooks/useApiKey';
import ApiKeyManager from './components/ApiKeyManager';
import useAuth from './hooks/useAuth';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// UI and Component imports
import Spinner from './components/Spinner';
import Header from './components/Header';
import ConfirmationModal from './components/ConfirmationModal';
import GenerationCard from './components/GenerationCard';
import CodeBlock from './components/CodeBlock';
import PromptLibrary from './components/PromptLibrary';
import KnowledgeStore from './components/KnowledgeStore';
import { CodeSample, User } from './types';
import { ListIcon, LayersIcon, CheckCircleIcon, CodeBracketIcon, DocumentArrowDownIcon, SaveIcon, CheckIcon } from './components/IconComponents';

// Service imports
import {
  generateProjectOutline,
  generateTechStack,
  generateTestPlan,
  generateCodeSamples,
} from './services/geminiService';


type GenerationState<T> = {
  isLoading: boolean;
  content: T | null;
  error: string | null;
};

type Page = 'planner' | 'library' | 'knowledge';

const MainApp: React.FC<{ user: User, onLogout: () => void, onManageApiKey: () => void }> = ({ user, onLogout, onManageApiKey }) => {
    const [projectDescription, setProjectDescription] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [currentPage, setCurrentPage] = useState<Page>('planner');
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

    const [outline, setOutline] = useState<GenerationState<string>>({ isLoading: false, content: null, error: null });
    const [techStack, setTechStack] = useState<GenerationState<string>>({ isLoading: false, content: null, error: null });
    const [testPlan, setTestPlan] = useState<GenerationState<string>>({ isLoading: false, content: null, error: null });
    const [codeSamples, setCodeSamples] = useState<GenerationState<CodeSample[]>>({ isLoading: false, content: null, error: null });

    const [hasSavedProject, setHasSavedProject] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
    
    const resultsRef = useRef<HTMLDivElement>(null);
    
    const LOCAL_STORAGE_KEY = `aiProjectPlannerSave_${user.id}`;

    useEffect(() => {
        const savedData = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (savedData) {
        setHasSavedProject(true);
        }
    }, [LOCAL_STORAGE_KEY]);

    const hasResults = outline.content || techStack.content || testPlan.content || codeSamples.content;

    const handleSaveProject = useCallback(() => {
        if (!projectDescription && !hasResults) {
            alert("Nothing to save.");
            return;
        }

        setSaveStatus('saving');
        
        const dataToSave = {
        projectDescription,
        outline: outline.content,
        techStack: techStack.content,
        testPlan: testPlan.content,
        codeSamples: codeSamples.content,
        };

        try {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(dataToSave));
            setHasSavedProject(true);
            setSaveStatus('saved');
            setTimeout(() => setSaveStatus('idle'), 2000);
        } catch (error) {
            console.error("Failed to save project:", error);
            alert("There was an error saving your project.");
            setSaveStatus('idle');
        }
    }, [projectDescription, outline.content, techStack.content, testPlan.content, codeSamples.content, hasResults, LOCAL_STORAGE_KEY]);

    const handleLoadProject = useCallback(() => {
        const savedData = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (savedData) {
            try {
                const parsedData = JSON.parse(savedData);
                setProjectDescription(parsedData.projectDescription || '');
                setOutline({ isLoading: false, content: parsedData.outline || null, error: null });
                setTechStack({ isLoading: false, content: parsedData.techStack || null, error: null });
                setTestPlan({ isLoading: false, content: parsedData.testPlan || null, error: null });
                setCodeSamples({ isLoading: false, content: parsedData.codeSamples || null, error: null });
                
                if (parsedData.outline || parsedData.techStack || parsedData.testPlan || parsedData.codeSamples) {
                    setTimeout(() => {
                        resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
                    }, 100);
                }

            } catch (error) {
                console.error("Failed to load project:", error);
                alert("There was an error loading your project. The saved data might be corrupted.");
            }
        }
    }, [LOCAL_STORAGE_KEY]);

    const handleGenerateAll = useCallback(async () => {
        if (!projectDescription.trim()) {
        alert("Please enter a project description.");
        return;
        }

        setIsGenerating(true);
        setOutline({ isLoading: true, content: null, error: null });
        setTechStack({ isLoading: true, content: null, error: null });
        setTestPlan({ isLoading: true, content: null, error: null });
        setCodeSamples({ isLoading: true, content: null, error: null });
        
        setTimeout(() => {
            resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);

        const outlinePromise = generateProjectOutline(projectDescription).then(content => {
        setOutline({ isLoading: false, content, error: null });
        }).catch(error => setOutline({ isLoading: false, content: null, error: error.message }));

        const techStackPromise = generateTechStack(projectDescription).then(content => {
        setTechStack({ isLoading: false, content, error: null });
        }).catch(error => setTechStack({ isLoading: false, content: null, error: error.message }));
        
        const testPlanPromise = generateTestPlan(projectDescription).then(content => {
        setTestPlan({ isLoading: false, content, error: null });
        }).catch(error => setTestPlan({ isLoading: false, content: null, error: error.message }));

        const codeSamplesPromise = generateCodeSamples(projectDescription).then(content => {
        setCodeSamples({ isLoading: false, content, error: null });
        }).catch(error => setCodeSamples({ isLoading: false, content: null, error: error.message }));

        await Promise.all([outlinePromise, techStackPromise, testPlanPromise, codeSamplesPromise]);

        setIsGenerating(false);

    }, [projectDescription]);

    const handleConfirmLogout = () => {
        onLogout();
        setIsLogoutModalOpen(false);
    };
    
    const renderPlannerPage = () => (
        <>
        <div className="bg-slate-800/50 rounded-xl shadow-lg border border-slate-700 p-6" id="print-area">
            <div className="flex justify-between items-center mb-2 no-print">
                <label htmlFor="project-description" className="block text-lg font-medium text-slate-200">
                1. Describe your project
                </label>
                {hasSavedProject && (
                <button
                    onClick={handleLoadProject}
                    disabled={isGenerating}
                    className="flex items-center space-x-2 text-sm text-sky-400 hover:text-sky-300 transition-colors disabled:text-slate-500 disabled:cursor-not-allowed"
                >
                    <DocumentArrowDownIcon className="w-5 h-5" />
                    <span>Load Saved Project</span>
                </button>
                )}
            </div>
            <p className="text-sm text-slate-400 mb-4 no-print">
                Start by providing a clear and concise description of your project. The more detail you provide, the better the AI-generated brief will be.
            </p>
            <textarea
                id="project-description"
                rows={8}
                className="w-full bg-slate-900/70 border border-slate-600 rounded-md p-4 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition duration-200 text-slate-200 placeholder-slate-500 no-print"
                placeholder="e.g., An e-commerce platform for selling custom-designed t-shirts. Users can upload their designs, and we'll handle printing and shipping. The platform needs a user authentication system, a product catalog, a shopping cart, and a payment gateway integration..."
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
                disabled={isGenerating}
            />
            <div className="mt-6 flex justify-end items-center gap-4 no-print">
                <button
                    onClick={handleSaveProject}
                    disabled={saveStatus !== 'idle' || isGenerating}
                    className="flex items-center space-x-2 bg-slate-700 hover:bg-slate-600 disabled:bg-slate-500 disabled:cursor-not-allowed text-white font-medium py-3 px-6 rounded-lg transition duration-300"
                >
                    {saveStatus === 'saved' ? <CheckIcon className="w-5 h-5 text-green-400" /> : <SaveIcon className="w-5 h-5" />}
                    <span>{saveStatus === 'saved' ? 'Saved!' : 'Save Project'}</span>
                </button>
                <button
                onClick={handleGenerateAll}
                disabled={isGenerating || !projectDescription.trim()}
                className="bg-sky-600 hover:bg-sky-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold py-3 px-8 rounded-lg transition duration-300 transform hover:scale-105 shadow-lg disabled:shadow-none"
                >
                {isGenerating ? 'Generating...' : 'Kickstart Project'}
                </button>
            </div>
            </div>
            
            {(isGenerating || hasResults) && (
                <div ref={resultsRef} className="mt-12" id="print-area">
                    <h2 className="text-2xl font-bold text-slate-100 mb-6">Your Project Brief</h2>
                    <div className="space-y-8">
                        <GenerationCard title="Project Outline" icon={<ListIcon className="w-6 h-6" />} isLoading={outline.isLoading} isEditable content={outline.content || ''} onContentChange={newContent => setOutline(s => ({...s, content: newContent}))}>
                            <ReactMarkdown>{outline.content || ''}</ReactMarkdown>
                        </GenerationCard>

                        <GenerationCard title="Tech Stack Recommendation" icon={<LayersIcon className="w-6 h-6" />} isLoading={techStack.isLoading} isEditable content={techStack.content || ''} onContentChange={newContent => setTechStack(s => ({...s, content: newContent}))}>
                            <ReactMarkdown>{techStack.content || ''}</ReactMarkdown>
                        </GenerationCard>

                        <GenerationCard title="E2E Test Plan" icon={<CheckCircleIcon className="w-6 h-6" />} isLoading={testPlan.isLoading} isEditable content={testPlan.content || ''} onContentChange={newContent => setTestPlan(s => ({...s, content: newContent}))}>
                            <ReactMarkdown>{testPlan.content || ''}</ReactMarkdown>
                        </GenerationCard>
                        
                        <GenerationCard title="Code Samples" icon={<CodeBracketIcon className="w-6 h-6" />} isLoading={codeSamples.isLoading}>
                        {codeSamples.content && codeSamples.content.map(sample => (
                            <div key={sample.id}>
                                <h4 className="font-bold text-slate-200 mt-4 mb-2">{sample.title}</h4>
                                <CodeBlock code={sample.code} language={sample.language} />
                            </div>
                        ))}
                        </GenerationCard>
                    </div>
                </div>
            )}
        </>
    );

    const NavButton: React.FC<{ page: Page; children: React.ReactNode }> = ({ page, children }) => {
        const isActive = currentPage === page;
        return (
          <button
            onClick={() => setCurrentPage(page)}
            className={`px-1 py-2 text-md font-medium transition-colors border-b-2 ${
              isActive
                ? 'border-sky-400 text-sky-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {children}
          </button>
        );
      };

    return (
        <div className="bg-slate-900 text-slate-100 min-h-screen font-sans">
          <Header user={user} onLogout={() => setIsLogoutModalOpen(true)} onManageApiKey={onManageApiKey} />
           <ConfirmationModal
                isOpen={isLogoutModalOpen}
                onClose={() => setIsLogoutModalOpen(false)}
                onConfirm={handleConfirmLogout}
                title="Confirm Logout"
                message="Are you sure you want to log out?"
                confirmText="Logout"
                confirmButtonClass="bg-sky-600 hover:bg-sky-500"
            />
          <main className="max-w-6xl mx-auto p-4 md:p-8">
            <div className="mb-8">
                <nav className="-mb-px flex space-x-6 border-b border-slate-700">
                    <NavButton page="planner">Project Planner</NavButton>
                    <NavButton page="library">Prompt Library</NavButton>
                    <NavButton page="knowledge">Knowledge Store</NavButton>
                </nav>
            </div>

            {currentPage === 'planner' && renderPlannerPage()}
            {currentPage === 'library' && <PromptLibrary />}
            {currentPage === 'knowledge' && <KnowledgeStore user={user}/>}
          </main>
        </div>
      );
}


const App: React.FC = () => {
    const { apiKey, isKeySet, isModalOpen, setIsModalOpen, saveApiKey } = useApiKey();
    const { user, login, register, logout, isLoading: isAuthLoading, error, setError } = useAuth();
    const [isLoginView, setIsLoginView] = useState(true);

    if (isAuthLoading) {
        return (
            <div className="bg-slate-900 min-h-screen flex justify-center items-center">
                <Spinner />
            </div>
        );
    }
    
    if (!isKeySet) {
        return <ApiKeyManager onSave={saveApiKey} isDismissible={false} />;
    }

    if (!user) {
        const handleSwitchView = () => {
            setError(null);
            setIsLoginView(prev => !prev);
        }

        return isLoginView ? (
            <LoginPage onLogin={login} onSwitchToRegister={handleSwitchView} error={error} />
        ) : (
            <RegisterPage onRegister={register} onSwitchToLogin={handleSwitchView} error={error} />
        );
    }

    return (
      <>
        {isModalOpen && <ApiKeyManager onSave={saveApiKey} currentKey={apiKey} isDismissible={true} onClose={() => setIsModalOpen(false)} />}
        <MainApp user={user} onLogout={logout} onManageApiKey={() => setIsModalOpen(true)} />
      </>
    );
};

export default App;