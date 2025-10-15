import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Prompt } from '../types';
import { PlusIcon, EditIcon, TrashIcon, CheckIcon, ShareIcon } from './IconComponents';
import ConfirmationModal from './ConfirmationModal';

const PROMPTS_STORAGE_KEY = 'aiPromptLibrary';

const initialPrompts: Omit<Prompt, 'id' | 'createdAt' | 'updatedAt'>[] = [
    {
        title: "Banking Money Transfer Tests",
        category: "Fintech",
        role: "QA Engineer",
        description: "Create detailed automated test cases for money transfer and balance validation, covering success, failure, and edge cases.",
        example: "User transfers $100 from Savings to Checking. Validate balances and transaction history.",
        outputFormat: "Table: Test Case ID, Description, Steps, Expected Result, Priority.",
    },
    {
        title: "E-Commerce Checkout Flow",
        category: "E-Commerce",
        role: "Automation Engineer",
        description: "Design automation scenarios for add-to-cart, applying discounts, payment processing, and order tracking.",
        example: "Add 2 products, apply a 10% coupon, pay with a credit card, and verify the order confirmation.",
        outputFormat: "Gherkin-style feature file for BDD testing.",
    },
    {
        title: "Healthcare Patient Registration",
        category: "Healthcare",
        role: "QA Analyst",
        description: "Generate automation scripts for patient registration and doctor appointment scheduling, ensuring data privacy (HIPAA).",
        example: "Register a new patient, book an appointment, and verify the confirmation notification.",
        outputFormat: "Test script in Playwright (TypeScript).",
    },
    {
        title: "Insurance Quote Generation",
        category: "Fintech",
        role: "QA Lead",
        description: "Generate test cases for an insurance quote and claim workflow, focusing on calculation logic and status transitions.",
        example: "Generate a motor insurance quote for a 25-year-old with a sports car and raise a claim.",
        outputFormat: "Test steps with expected premium values and validation rules.",
    },
    {
        title: "Travel Booking & Cancellation",
        category: "Travel",
        role: "QA Engineer",
        description: "Test booking, modification, and cancellation flows in a travel portal, focusing on price updates and refund logic.",
        example: "Book a round-trip flight, cancel the return leg, and verify the partial refund is processed correctly.",
        outputFormat: "Test scenario matrix covering different user actions and system responses.",
    },
    {
        title: "Logistics Order Tracking",
        category: "Logistics",
        role: "QA Analyst",
        description: "Generate test cases for real-time order tracking and delivery status updates in a supply chain application.",
        example: "An order is dispatched, its GPS location is tracked live, and status changes to 'Delivered' upon confirmation.",
        outputFormat: "Table with columns for Action, System State (Driver App), and Expected State (Customer App).",
    },
    {
        title: "AI Recommendation Engine",
        category: "AI/ML",
        role: "Data QA Analyst",
        description: "Validate the accuracy and personalization of an AI-powered product recommendation engine.",
        example: "A user who frequently buys sci-fi books is shown recommendations for new releases in the same genre, not random genres.",
        outputFormat: "Table: Input (User History), Predicted Output (Recommendations), Expected Output, Accuracy Score.",
    },
    {
        title: "Gaming In-App Purchases",
        category: "Gaming",
        role: "Game Tester",
        description: "Create test cases for in-game currency purchases and item unlocking, verifying transaction integrity and player inventory.",
        example: "Player buys 1000 gems, the amount is correctly deducted from their payment method, and gems are added to their in-game wallet.",
        outputFormat: "Scenario table with steps for purchase, validation, and failure handling.",
    },
    {
        title: "SaaS Subscription Upgrade",
        category: "SaaS",
        role: "SaaS QA Engineer",
        description: "Validate the subscription upgrade flow, including payment, feature access levels, and billing changes.",
        example: "A user on the 'Free' plan upgrades to the 'Pro' plan. Verify that pro-level features are unlocked and billing is initiated.",
        outputFormat: "Checklist of feature flags and access rights to verify for each subscription tier.",
    },
    {
        title: "Java Selenium Login Test (Data-Driven)",
        category: "Web Testing",
        role: "Automation Tester",
        description: "Generate a data-driven login test using Java, Selenium, and TestNG, reading credentials from a CSV file.",
        example: "The test should iterate through a list of username/password pairs (valid, invalid, empty) and assert the expected outcome for each.",
        outputFormat: "Complete Java code for a TestNG class with a @DataProvider.",
    },
    {
        title: "Dynamic Web Table Handling",
        category: "Web Testing",
        role: "Automation Tester",
        description: "Create a Java Selenium script to handle a dynamic web table. The script should find a specific row based on a cell's value and retrieve another value from that same row.",
        example: "In a table of users, find the user with email 'test@example.com' and verify their status is 'Active'.",
        outputFormat: "A reusable Java method that accepts the table element, search column index, search value, and return column index.",
    },
    {
        title: "Page Object Model (POM) Structure",
        category: "Web Testing",
        role: "Automation Tester",
        description: "Generate the class structure for the Page Object Model (POM) for a given URL, including WebElement locators and methods for page actions.",
        example: "Generate a LoginPage.java class with locators for username, password, and login button, and a method `login(user, pass)`.",
        outputFormat: "Complete Java class code for the specified page.",
    },
    {
        title: "Explicit Wait for AJAX Elements",
        category: "Web Testing",
        role: "Automation Tester",
        description: "Provide a Java Selenium code snippet demonstrating the use of `WebDriverWait` and `ExpectedConditions` to reliably interact with an element that loads asynchronously.",
        example: "After clicking a 'Load Data' button, wait for a results container to be visible before asserting its content.",
        outputFormat: "A concise, commented Java code snippet.",
    },
    {
        title: "File Upload with Selenium",
        category: "Web Testing",
        role: "Automation Tester",
        description: "Create a Java Selenium test script that demonstrates how to upload a file using the `sendKeys` method on a file input element.",
        example: "Navigate to a profile page, locate the 'profile picture' input field, and upload a local image file.",
        outputFormat: "A complete Java test method using TestNG or JUnit.",
    },
    {
        title: "Cross-Browser Test Suite Config",
        category: "Web Testing",
        role: "Automation Tester",
        description: "Generate an XML configuration file for TestNG or a Maven `pom.xml` profile setup to run a Selenium test suite across multiple browsers (Chrome, Firefox, Edge).",
        example: "The configuration should allow specifying the browser via a parameter and run the test suite in parallel.",
        outputFormat: "A well-structured XML configuration file with comments.",
    },
    {
        title: "Exploratory Testing Charter",
        category: "Web Testing",
        role: "Manual Tester",
        description: "Create an exploratory testing charter for a new feature, outlining the mission, scope, tactics, and potential risks to investigate.",
        example: "Charter for a new 'Advanced Search' feature. Mission: Discover if search filters work logically and handle edge cases gracefully.",
        outputFormat: "A structured text block with sections for Charter, Mission, Scope, Test Ideas, and Risks.",
    },
    {
        title: "Usability Testing Checklist",
        category: "Web Testing",
        role: "Manual Tester",
        description: "Generate a comprehensive usability testing checklist for a user-facing application, focusing on navigation, accessibility, and user experience.",
        example: "Checklist for an e-commerce product page, including items like 'Is the 'Add to Cart' button clearly visible?' and 'Can all interactive elements be accessed via keyboard?'",
        outputFormat: "A markdown list categorized by heuristics (e.g., Learnability, Efficiency, Accessibility).",
    },
    {
        title: "High-Priority Bug Report Template",
        category: "Web Testing",
        role: "Manual Tester",
        description: "Create a template for a high-quality, effective bug report, including all necessary fields to ensure developers can quickly reproduce and fix the issue.",
        example: "A bug report for a broken payment button on the checkout page.",
        outputFormat: "A structured template with fields for Title, Environment, Steps to Reproduce, Expected Result, Actual Result, and Attachments.",
    },
    {
        title: "Regression Test Plan from User Stories",
        category: "Web Testing",
        role: "Manual Tester",
        description: "Analyze a set of user stories for a new sprint and create a prioritized list of existing features that need regression testing.",
        example: "User stories for changing the login API. Regression plan should include testing password reset, session timeouts, and 'Remember Me' functionality.",
        outputFormat: "A prioritized list of regression test scenarios with a brief justification for each.",
    }
];

const PromptLibrary: React.FC = () => {
    const [prompts, setPrompts] = useState<Prompt[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [promptToEdit, setPromptToEdit] = useState<Prompt | null>(null);
    const [promptToDelete, setPromptToDelete] = useState<Prompt | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('All');
    const [sortBy, setSortBy] = useState('newest');
    const [toast, setToast] = useState<{ message: string; visible: boolean }>({ message: '', visible: false });
    const [openMenuId, setOpenMenuId] = useState<string | null>(null);

    useEffect(() => {
        try {
            const storedPrompts = localStorage.getItem(PROMPTS_STORAGE_KEY);
            if (storedPrompts) {
                setPrompts(JSON.parse(storedPrompts));
            } else {
                // Seed with initial data if nothing is in local storage
                const seededPrompts = initialPrompts.map(p => {
                    const now = new Date().toISOString();
                    return {
                        ...p,
                        id: self.crypto.randomUUID(),
                        createdAt: now,
                        updatedAt: now
                    };
                });
                setPrompts(seededPrompts);
                localStorage.setItem(PROMPTS_STORAGE_KEY, JSON.stringify(seededPrompts));
            }
        } catch (error) {
            console.error("Failed to load or parse prompts from localStorage", error);
        }
    }, []);

    const showToast = (message: string) => {
        setToast({ message, visible: true });
        setTimeout(() => setToast({ message: '', visible: false }), 3000);
    };

    const handleSavePrompt = (promptData: Omit<Prompt, 'id' | 'createdAt' | 'updatedAt'>) => {
        const now = new Date().toISOString();
        if (promptToEdit) {
            const updatedPrompts = prompts.map(p =>
                p.id === promptToEdit.id ? { ...promptToEdit, ...promptData, updatedAt: now } : p
            );
            setPrompts(updatedPrompts);
            localStorage.setItem(PROMPTS_STORAGE_KEY, JSON.stringify(updatedPrompts));
            showToast("Prompt updated successfully!");
        } else {
            const newPrompt: Prompt = {
                ...promptData,
                id: self.crypto.randomUUID(),
                createdAt: now,
                updatedAt: now,
            };
            const updatedPrompts = [newPrompt, ...prompts];
            setPrompts(updatedPrompts);
            localStorage.setItem(PROMPTS_STORAGE_KEY, JSON.stringify(updatedPrompts));
            showToast("Prompt created successfully!");
        }
        setIsModalOpen(false);
        setPromptToEdit(null);
    };

    const handleConfirmDelete = () => {
        if (promptToDelete) {
            const updatedPrompts = prompts.filter(p => p.id !== promptToDelete.id);
            setPrompts(updatedPrompts);
            localStorage.setItem(PROMPTS_STORAGE_KEY, JSON.stringify(updatedPrompts));
            showToast("Prompt deleted.");
            setPromptToDelete(null);
        }
    };

    const handleCopyPromptAsText = useCallback((prompt: Prompt) => {
        const textToCopy = `
Title: ${prompt.title}
Role: ${prompt.role}
Category: ${prompt.category}

Description:
${prompt.description}

Example:
${prompt.example}

Output Format:
${prompt.outputFormat}
        `.trim();
        navigator.clipboard.writeText(textToCopy);
        showToast('Prompt copied as text!');
        setOpenMenuId(null);
    }, []);

    const handleDownloadPromptAsJson = useCallback((prompt: Prompt) => {
        const jsonString = JSON.stringify(prompt, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${prompt.title.replace(/\s+/g, '_')}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        setOpenMenuId(null);
    }, []);
    
    const categories = useMemo(() => ['All', ...Array.from(new Set(prompts.map(p => p.category)))], [prompts]);
    
    const filteredAndSortedPrompts = useMemo(() => {
        const lowercasedSearchTerm = searchTerm.toLowerCase();
        return prompts
            .filter(p => 
                (p.title.toLowerCase().includes(lowercasedSearchTerm) || 
                 p.description.toLowerCase().includes(lowercasedSearchTerm) ||
                 p.role.toLowerCase().includes(lowercasedSearchTerm)) &&
                (filterCategory === 'All' || p.category === filterCategory)
            )
            .sort((a, b) => {
                if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
                if (sortBy === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
                if (sortBy === 'alphabetical') return a.title.localeCompare(b.title);
                return 0;
            });
    }, [prompts, searchTerm, filterCategory, sortBy]);

    const handleOpenModal = (prompt: Prompt | null = null) => {
        setPromptToEdit(prompt);
        setIsModalOpen(true);
    };

    return (
        <div>
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-100">Prompt Library</h1>
                    <p className="text-md text-slate-400 mt-1">Create, manage, and reuse your powerful prompt templates.</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="flex w-full md:w-auto items-center justify-center gap-2 bg-sky-600 hover:bg-sky-500 text-white font-bold py-2 px-4 rounded-lg transition duration-300 transform hover:scale-105 shadow-lg"
                >
                    <PlusIcon className="w-5 h-5" />
                    Add New Prompt
                </button>
            </div>

            {/* Controls */}
            <div className="bg-slate-800/50 rounded-lg border border-slate-700 p-4 mb-8 flex flex-col md:flex-row gap-4 items-center">
                <input
                    type="text"
                    placeholder="Search prompts by title, description, or role..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full md:w-1/2 bg-slate-900/70 border border-slate-600 rounded-md py-2 px-4 focus:ring-2 focus:ring-sky-500 transition text-slate-200"
                />
                <div className="flex w-full md:w-1/2 gap-4">
                    <select
                        value={filterCategory}
                        onChange={e => setFilterCategory(e.target.value)}
                        className="flex-1 bg-slate-900/70 border border-slate-600 rounded-md py-2 px-3 focus:ring-2 focus:ring-sky-500 transition text-slate-200"
                    >
                        {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                    <select
                        value={sortBy}
                        onChange={e => setSortBy(e.target.value)}
                        className="flex-1 bg-slate-900/70 border border-slate-600 rounded-md py-2 px-3 focus:ring-2 focus:ring-sky-500 transition text-slate-200"
                    >
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                        <option value="alphabetical">Alphabetical</option>
                    </select>
                </div>
            </div>

            {/* Prompts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAndSortedPrompts.map(prompt => (
                    <div key={prompt.id} className="bg-slate-800/50 rounded-xl shadow-lg border border-slate-700 flex flex-col justify-between p-6 hover:border-sky-500 transition-all duration-300">
                        <div>
                            <div className="flex justify-between items-start mb-2 gap-2">
                                <h3 className="text-lg font-bold text-slate-100">{prompt.title}</h3>
                                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                                   <span className="text-xs bg-sky-900/50 text-sky-300 px-2 py-1 rounded-full whitespace-nowrap">{prompt.category}</span>
                                   <span className="text-xs bg-indigo-900/50 text-indigo-300 px-2 py-1 rounded-full whitespace-nowrap">{prompt.role}</span>
                                </div>
                            </div>
                            <p className="text-sm text-slate-400 mb-4 line-clamp-3">{prompt.description}</p>
                        </div>
                        <div className="border-t border-slate-700 pt-4 mt-4 flex justify-between items-center">
                            <p className="text-xs text-slate-500">
                                Updated: {new Date(prompt.updatedAt).toLocaleDateString()}
                            </p>
                            <div className="flex gap-1 relative">
                                <button onClick={() => handleOpenModal(prompt)} className="text-slate-400 hover:text-sky-400 p-1.5 rounded-md hover:bg-slate-700/50 transition"><EditIcon className="w-5 h-5" /></button>
                                <button onClick={() => setPromptToDelete(prompt)} className="text-slate-400 hover:text-red-400 p-1.5 rounded-md hover:bg-slate-700/50 transition"><TrashIcon className="w-5 h-5" /></button>
                                <button onClick={() => setOpenMenuId(openMenuId === prompt.id ? null : prompt.id)} className="text-slate-400 hover:text-green-400 p-1.5 rounded-md hover:bg-slate-700/50 transition"><ShareIcon className="w-5 h-5" /></button>
                                {openMenuId === prompt.id && (
                                    <div className="absolute right-0 bottom-full mb-2 w-40 bg-slate-900 border border-slate-600 rounded-md shadow-lg z-10">
                                        <button onClick={() => handleCopyPromptAsText(prompt)} className="w-full text-left text-sm text-slate-200 px-3 py-2 hover:bg-slate-700/50 rounded-t-md transition">Copy as Text</button>
                                        <button onClick={() => handleDownloadPromptAsJson(prompt)} className="w-full text-left text-sm text-slate-200 px-3 py-2 hover:bg-slate-700/50 rounded-b-md transition">Download as JSON</button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
             {filteredAndSortedPrompts.length === 0 && (
                <div className="text-center py-16 text-slate-500">
                    <p className="text-lg">No prompts found.</p>
                    <p>Try adjusting your search or filters, or add a new prompt!</p>
                </div>
            )}

            {/* Modals and Toast */}
            <PromptModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSavePrompt} promptToEdit={promptToEdit} />
            <ConfirmationModal 
                isOpen={!!promptToDelete} 
                onClose={() => setPromptToDelete(null)} 
                onConfirm={handleConfirmDelete}
                title="Confirm Deletion"
                message="Are you sure you want to delete this prompt? This action cannot be undone."
                confirmText="Delete"
                confirmButtonClass="bg-red-600 hover:bg-red-500"
            />
            <Toast message={toast.message} isVisible={toast.visible} />
        </div>
    );
};

const initialFormState = { title: '', category: '', role: '', description: '', example: '', outputFormat: '' };

const PromptModal: React.FC<{isOpen: boolean; onClose: () => void; onSave: (data: Omit<Prompt, 'id' | 'createdAt' | 'updatedAt'>) => void; promptToEdit: Prompt | null;}> = ({ isOpen, onClose, onSave, promptToEdit }) => {
    const [formData, setFormData] = useState(initialFormState);
    const [initialData, setInitialData] = useState(initialFormState);
    const [isDirty, setIsDirty] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);

    useEffect(() => {
        if (isOpen) {
            const dataToLoad = promptToEdit
              ? {
                  title: promptToEdit.title,
                  category: promptToEdit.category,
                  role: promptToEdit.role,
                  description: promptToEdit.description,
                  example: promptToEdit.example,
                  outputFormat: promptToEdit.outputFormat,
                }
              : initialFormState;
            setFormData(dataToLoad);
            setInitialData(dataToLoad);
        }
    }, [promptToEdit, isOpen]);

    useEffect(() => {
        setIsDirty(JSON.stringify(formData) !== JSON.stringify(initialData));
    }, [formData, initialData]);

    const handleCloseRequest = () => {
        if (isDirty) {
            setIsConfirmOpen(true);
        } else {
            onClose();
        }
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    const handleDiscard = () => {
        setIsConfirmOpen(false);
        onClose();
    };
    
    const handleSaveAndClose = (e: React.FormEvent) => {
        handleSubmit(e);
        setIsConfirmOpen(false);
    };

    if (!isOpen) return null;

    return (
        <>
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={handleCloseRequest}>
                <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                    <div className="p-6 border-b border-slate-700">
                        <h2 className="text-2xl font-bold text-slate-100">{promptToEdit ? 'Edit Prompt' : 'Create New Prompt'}</h2>
                    </div>
                    <form onSubmit={handleSubmit} className="flex-grow overflow-y-auto p-6 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Title</label>
                            <input type="text" placeholder="e.g., Generate E2E Tests for Login Page" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-slate-900/70 border border-slate-600 rounded-md p-2 text-slate-200 placeholder-slate-500" required />
                        </div>
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className="block text-sm font-medium text-slate-300 mb-1">Category</label>
                                <input type="text" placeholder="e.g., Fintech" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full bg-slate-900/70 border border-slate-600 rounded-md p-2 text-slate-200 placeholder-slate-500" required />
                            </div>
                             <div className="flex-1">
                                <label className="block text-sm font-medium text-slate-300 mb-1">Role</label>
                                <input type="text" placeholder="e.g., QA Engineer" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} className="w-full bg-slate-900/70 border border-slate-600 rounded-md p-2 text-slate-200 placeholder-slate-500" required />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Description</label>
                            <textarea rows={3} placeholder="e.g., Create comprehensive end-to-end test cases for the user login flow, including positive and negative scenarios." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-slate-900/70 border border-slate-600 rounded-md p-2 text-slate-200 placeholder-slate-500" required />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Example</label>
                            <textarea rows={2} placeholder="e.g., User enters valid credentials and successfully logs in. User enters invalid password and sees an error message." value={formData.example} onChange={e => setFormData({...formData, example: e.target.value})} className="w-full bg-slate-900/70 border border-slate-600 rounded-md p-2 text-slate-200 placeholder-slate-500" />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Output Format</label>
                            <input type="text" placeholder="e.g., Gherkin-style feature file" value={formData.outputFormat} onChange={e => setFormData({...formData, outputFormat: e.target.value})} className="w-full bg-slate-900/70 border border-slate-600 rounded-md p-2 text-slate-200 placeholder-slate-500" />
                        </div>
                    </form>
                     <div className="p-6 border-t border-slate-700 flex justify-end gap-4">
                        <button type="button" onClick={handleCloseRequest} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition">Cancel</button>
                        <button type="submit" form="prompt-form" onClick={handleSubmit} className="bg-sky-600 hover:bg-sky-500 text-white font-bold py-2 px-4 rounded-lg transition">Save Prompt</button>
                    </div>
                </div>
            </div>
            <UnsavedChangesModal 
                isOpen={isConfirmOpen} 
                onClose={() => setIsConfirmOpen(false)}
                onDiscard={handleDiscard}
                onSaveAndClose={handleSaveAndClose}
            />
        </>
    );
};

const UnsavedChangesModal: React.FC<{isOpen: boolean; onClose: () => void; onDiscard: () => void; onSaveAndClose: (e: React.FormEvent) => void;}> = ({isOpen, onClose, onDiscard, onSaveAndClose}) => {
    if(!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[60] p-4">
            <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                <div className="p-6">
                    <h3 className="text-xl font-bold text-slate-100">Unsaved Changes</h3>
                    <p className="text-slate-400 mt-2">You have unsaved changes. Would you like to save them before closing?</p>
                </div>
                 <div className="p-4 bg-slate-900/50 rounded-b-xl flex justify-end gap-4">
                    <button onClick={onClose} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition">Cancel</button>
                    <button onClick={onDiscard} className="bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-4 rounded-lg transition">Discard</button>
                    <button onClick={onSaveAndClose} className="bg-sky-600 hover:bg-sky-500 text-white font-bold py-2 px-4 rounded-lg transition">Save and Close</button>
                </div>
            </div>
        </div>
    )
};


const Toast: React.FC<{ message: string; isVisible: boolean }> = ({ message, isVisible }) => {
    return (
      <div className={`fixed bottom-5 right-5 bg-green-600 text-white py-2 px-5 rounded-lg shadow-xl transition-transform duration-300 ${isVisible ? 'translate-x-0' : 'translate-x-[120%]'}`}>
        <div className="flex items-center gap-2">
            <CheckIcon className="w-5 h-5" />
            <span>{message}</span>
        </div>
      </div>
    );
};


export default PromptLibrary;