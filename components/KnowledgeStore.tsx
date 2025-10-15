import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { User, KnowledgeBase, KBContent } from '../types';
import { 
    PlusIcon, EditIcon, TrashIcon, CheckIcon, BookOpenIcon,
    BuildingOffice2Icon, BeakerIcon, EllipsisVerticalIcon, Cog6ToothIcon, CloudArrowUpIcon,
    ArrowUturnLeftIcon, GlobeAltIcon, DocumentTextIcon, LinkIcon, SaveIcon
} from './IconComponents';
import ConfirmationModal from './ConfirmationModal';

const KB_STORAGE_KEY_PREFIX = 'aiKnowledgeStore';

const initialKnowledgeBases: Omit<KnowledgeBase, 'id' | 'createdAt' | 'updatedAt'>[] = [
    {
        name: 'Default Knowledge Base',
        description: 'System default resources and general information.',
        documentCount: 1,
        storageUsed: 5,
        icon: 'BookOpenIcon',
        color: 'sky',
        category: 'General',
        domain: 'Internal Projects',
        content: {
            texts: [{ id: self.crypto.randomUUID(), name: 'Welcome Note', content: 'This is the default knowledge base for general-purpose information and quick notes.' }],
            urls: [],
            sitemapUrl: '',
            robotsTxtUrl: '',
            files: [],
            integrations: { notion: { connected: false, source: '' }, googleDrive: { connected: false, source: '' } }
        }
    },
    {
        name: 'Company Documentation',
        description: 'Internal resources, policies, and project documentation.',
        documentCount: 0,
        storageUsed: 15,
        icon: 'BuildingOffice2Icon',
        color: 'amber',
        category: 'Corporate',
        domain: 'SaaS Platform',
         content: {
            texts: [],
            urls: [{ id: self.crypto.randomUUID(), url: 'https://example.com/company-handbook' }],
            sitemapUrl: '',
            robotsTxtUrl: '',
            files: [],
            integrations: { notion: { connected: true, source: 'notion.so/company-docs' }, googleDrive: { connected: false, source: '' } }
        }
    },
    {
        name: 'Research Papers',
        description: 'Academic resources and papers for R&D projects.',
        documentCount: 0,
        storageUsed: 45,
        icon: 'BeakerIcon',
        color: 'emerald',
        category: 'Research',
        domain: 'AI/ML Development',
        content: {
            texts: [],
            urls: [],
            sitemapUrl: '',
            robotsTxtUrl: '',
            files: [],
            integrations: { notion: { connected: false, source: '' }, googleDrive: { connected: true, source: 'GDrive/Research' } }
        }
    }
];

// --- CONSTANTS ---
const ICONS: { [key: string]: React.FC<React.SVGProps<SVGSVGElement>> } = { BookOpenIcon, BuildingOffice2Icon, BeakerIcon };
const COLORS: { [key: string]: { bg: string; text: string; hover: string; border: string } } = {
    sky: { bg: 'bg-sky-600', text: 'text-sky-300', hover: 'hover:border-sky-500', border: 'border-sky-500' },
    amber: { bg: 'bg-amber-600', text: 'text-amber-300', hover: 'hover:border-amber-500', border: 'border-amber-500' },
    emerald: { bg: 'bg-emerald-600', text: 'text-emerald-300', hover: 'hover:border-emerald-500', border: 'border-emerald-500' },
    rose: { bg: 'bg-rose-600', text: 'text-rose-300', hover: 'hover:border-rose-500', border: 'border-rose-500' },
    indigo: { bg: 'bg-indigo-600', text: 'text-indigo-300', hover: 'hover:border-indigo-500', border: 'border-indigo-500' },
    purple: { bg: 'bg-purple-600', text: 'text-purple-300', hover: 'hover:border-purple-500', border: 'border-purple-500' },
    teal: { bg: 'bg-teal-600', text: 'text-teal-300', hover: 'hover:border-teal-500', border: 'border-teal-500' },
};
const CATEGORIES = ['General', 'Corporate', 'Research', 'Fintech', 'Healthcare', 'E-Commerce', 'Personal'];
const DOMAINS = ['Internal Projects', 'SaaS Platform', 'AI/ML Development', 'Customer Support', 'Marketing Campaigns', 'Mobile App'];

// --- MAIN COMPONENT ---
const KnowledgeStore: React.FC<{user: User}> = ({ user }) => {
    const STORAGE_KEY = `${KB_STORAGE_KEY_PREFIX}_${user.id}`;
    
    const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBase[]>([]);
    const [view, setView] = useState<{ page: 'grid' | 'detail'; kbId: string | null }>({ page: 'grid', kbId: null });
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [kbToEdit, setKbToEdit] = useState<KnowledgeBase | null>(null);
    const [toast, setToast] = useState({ message: '', visible: false });

    // --- DATA MANAGEMENT ---
    useEffect(() => {
        try {
            const storedKbs = localStorage.getItem(STORAGE_KEY);
            if (storedKbs) {
                setKnowledgeBases(JSON.parse(storedKbs));
            } else {
                const seededKbs = initialKnowledgeBases.map(kb => {
                    const now = new Date().toISOString();
                    return {
                        ...kb,
                        id: self.crypto.randomUUID(),
                        createdAt: now,
                        updatedAt: now,
                        documentCount: (kb.content.texts.length + kb.content.urls.length + kb.content.files.length)
                    };
                });
                setKnowledgeBases(seededKbs);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(seededKbs));
            }
        } catch (error) { console.error("Failed to load knowledge bases from localStorage", error); }
    }, [STORAGE_KEY]);

    const showToast = (message: string) => {
        setToast({ message, visible: true });
        setTimeout(() => setToast({ message: '', visible: false }), 3000);
    };

    const updateKnowledgeBases = (newKbs: KnowledgeBase[]) => {
        setKnowledgeBases(newKbs);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newKbs));
    };

    const handleSaveKb = (kbData: Omit<KnowledgeBase, 'id' | 'createdAt' | 'updatedAt' | 'content' | 'documentCount'>) => {
        const now = new Date().toISOString();
        if (kbToEdit) {
            const updatedKbs = knowledgeBases.map(kb =>
                kb.id === kbToEdit.id ? { ...kb, ...kbData, updatedAt: now } : kb
            );
            updateKnowledgeBases(updatedKbs);
            showToast("Knowledge base updated!");
        } else {
            const newKb: KnowledgeBase = {
                ...(kbData as any),
                id: self.crypto.randomUUID(),
                createdAt: now,
                updatedAt: now,
                documentCount: 0,
                content: { texts: [], urls: [], sitemapUrl: '', robotsTxtUrl: '', files: [], integrations: { notion: {connected: false, source: ''}, googleDrive: {connected: false, source: ''} } }
            };
            updateKnowledgeBases([newKb, ...knowledgeBases]);
            showToast("Knowledge base created!");
        }
        setIsModalOpen(false);
        setKbToEdit(null);
    };

    const handleUpdateKbContent = (kbId: string, newContent: KBContent) => {
        const now = new Date().toISOString();
        const updatedKbs = knowledgeBases.map(kb => 
            kb.id === kbId 
            ? { ...kb, content: newContent, documentCount: (newContent.texts.length + newContent.urls.length + newContent.files.length), updatedAt: now } 
            : kb
        );
        updateKnowledgeBases(updatedKbs);
        showToast("Knowledge base saved!");
    };

    const handleDeleteKb = (kbId: string) => {
        const updatedKbs = knowledgeBases.filter(kb => kb.id !== kbId);
        updateKnowledgeBases(updatedKbs);
        showToast("Knowledge base deleted.");
        setView({ page: 'grid', kbId: null });
    };

    const selectedKb = useMemo(() => knowledgeBases.find(kb => kb.id === view.kbId), [knowledgeBases, view.kbId]);

    // --- RENDER LOGIC ---
    if (view.page === 'detail' && selectedKb) {
        return <KnowledgeBaseDetail kb={selectedKb} onBack={() => setView({ page: 'grid', kbId: null })} onSave={handleUpdateKbContent} onDelete={handleDeleteKb} onEditMeta={() => { setKbToEdit(selectedKb); setIsModalOpen(true); }} />;
    }

    return (
        <>
            <KnowledgeStoreGrid 
                knowledgeBases={knowledgeBases} 
                onNewKb={() => { setKbToEdit(null); setIsModalOpen(true); }}
                onViewKb={(kb) => setView({ page: 'detail', kbId: kb.id })}
            />
            <KBModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSaveKb} kbToEdit={kbToEdit} />
            <Toast message={toast.message} isVisible={toast.visible} />
        </>
    );
};


// --- GRID VIEW COMPONENT ---
const KnowledgeStoreGrid: React.FC<{
    knowledgeBases: KnowledgeBase[], 
    onNewKb: () => void,
    onViewKb: (kb: KnowledgeBase) => void
}> = ({knowledgeBases, onNewKb, onViewKb}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('updated');

    const filteredAndSortedKbs = useMemo(() => {
        return knowledgeBases
            .filter(kb => kb.name.toLowerCase().includes(searchTerm.toLowerCase()))
            .sort((a, b) => {
                if (sortBy === 'name') return a.name.localeCompare(b.name);
                if (sortBy === 'updated') return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
                if (sortBy === 'created') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
                if (sortBy === 'category') return a.category.localeCompare(b.category);
                return 0;
            });
    }, [knowledgeBases, searchTerm, sortBy]);
    
    const stats = useMemo(() => ({
        total: knowledgeBases.length,
        documents: knowledgeBases.reduce((sum, kb) => sum + kb.documentCount, 0),
    }), [knowledgeBases]);

    return (
        <div>
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-100">Knowledge Store</h1>
                    <p className="text-md text-slate-400 mt-1">Create, manage, and organize your knowledge bases for AI-powered context.</p>
                </div>
                <button onClick={onNewKb} className="flex w-full md:w-auto items-center justify-center gap-2 bg-sky-600 hover:bg-sky-500 text-white font-bold py-2 px-4 rounded-lg transition duration-300 transform hover:scale-105 shadow-lg">
                    <PlusIcon className="w-5 h-5" /> New Knowledge Base
                </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatCard title="Total Knowledge Bases" value={stats.total} icon={<BookOpenIcon className="w-6 h-6"/>} />
                <StatCard title="Total Documents" value={stats.documents} icon={<DocumentTextIcon className="w-6 h-6"/>}/>
            </div>

            <div className="bg-slate-800/50 rounded-lg border border-slate-700 p-4 mb-8 flex flex-col md:flex-row gap-4 items-center">
                 <input type="text" placeholder="Search knowledge bases..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full md:flex-grow bg-slate-900/70 border border-slate-600 rounded-md py-2 px-4 focus:ring-2 focus:ring-sky-500 transition text-slate-200" />
                <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="w-full md:w-auto bg-slate-900/70 border border-slate-600 rounded-md py-2 px-3 focus:ring-2 focus:ring-sky-500 transition text-slate-200">
                    <option value="updated">Sort by: Last Modified</option>
                    <option value="created">Sort by: Date Created</option>
                    <option value="name">Sort by: Name (A-Z)</option>
                    <option value="category">Sort by: Category</option>
                </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAndSortedKbs.map(kb => 
                    <KnowledgeBaseCard key={kb.id} kb={kb} onView={() => onViewKb(kb)} />
                )}
            </div>
             {filteredAndSortedKbs.length === 0 && <div className="text-center py-16 text-slate-500 col-span-full"><p className="text-lg">No knowledge bases found.</p></div>}
        </div>
    );
};

// --- DETAIL VIEW COMPONENT ---
const KnowledgeBaseDetail: React.FC<{
    kb: KnowledgeBase, 
    onBack: () => void, 
    onSave: (kbId: string, newContent: KBContent) => void,
    onDelete: (kbId: string) => void,
    onEditMeta: () => void
}> = ({ kb, onBack, onSave, onDelete, onEditMeta }) => {
    const [content, setContent] = useState<KBContent>(kb.content);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSave = () => onSave(kb.id, content);
    const confirmDelete = () => { onDelete(kb.id); setIsDeleteModalOpen(false); };

    // --- Content Handlers ---
    const handleAddText = () => setContent(c => ({...c, texts: [...c.texts, {id: self.crypto.randomUUID(), name: 'New Snippet', content: ''}]}));
    const handleUpdateText = (id: string, field: 'name' | 'content', value: string) => setContent(c => ({ ...c, texts: c.texts.map(t => t.id === id ? {...t, [field]: value} : t)}));
    const handleDeleteText = (id: string) => setContent(c => ({...c, texts: c.texts.filter(t => t.id !== id)}));

    const handleAddUrl = () => setContent(c => ({...c, urls: [...c.urls, {id: self.crypto.randomUUID(), url: ''}]}));
    const handleUpdateUrl = (id: string, value: string) => setContent(c => ({...c, urls: c.urls.map(u => u.id === id ? {...u, url: value} : u)}));
    const handleDeleteUrl = (id: string) => setContent(c => ({...c, urls: c.urls.filter(u => u.id !== id)}));

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            // FIX: Explicitly type `file` as `File` to ensure properties are accessible.
            const newFiles = Array.from(e.target.files).map((file: File) => ({
                id: self.crypto.randomUUID(),
                name: file.name,
                type: file.type,
                size: file.size
            }));
            setContent(c => ({...c, files: [...c.files, ...newFiles]}));
        }
    };
    const handleDeleteFile = (id: string) => setContent(c => ({...c, files: c.files.filter(f => f.id !== id)}));
    
    const formatBytes = (bytes: number, decimals = 2) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    };
    
    return (
        <div>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <button onClick={onBack} className="flex items-center gap-2 text-sm text-sky-400 hover:text-sky-300 mb-2"><ArrowUturnLeftIcon className="w-5 h-5" /> Back to All Knowledge Bases</button>
                    <h1 className="text-3xl font-bold text-slate-100 flex items-center gap-3">{kb.name} <span onClick={onEditMeta} className="cursor-pointer text-slate-400 hover:text-sky-400"><EditIcon className="w-5 h-5"/></span></h1>
                    <p className="text-md text-slate-400 mt-1">{kb.description}</p>
                </div>
                <div className="flex items-center gap-2">
                     <button onClick={() => setIsDeleteModalOpen(true)} className="flex items-center gap-2 bg-slate-700 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg transition"><TrashIcon className="w-5 h-5" /> Delete</button>
                    <button onClick={handleSave} className="flex items-center gap-2 bg-sky-600 hover:bg-sky-500 text-white font-bold py-2 px-4 rounded-lg transition"><SaveIcon className="w-5 h-5" /> Save Changes</button>
                </div>
            </div>

            <div className="space-y-6">
                <ContentSection title="Text Content" icon={<DocumentTextIcon className="w-5 h-5"/>}>
                    <div className="space-y-4">
                        {content.texts.map((text, index) => (
                            <div key={text.id} className="bg-slate-900/50 p-3 rounded-lg">
                                <div className="flex justify-between items-center mb-2">
                                    <input type="text" value={text.name} onChange={e => handleUpdateText(text.id, 'name', e.target.value)} placeholder="Snippet Name" className="font-semibold text-slate-200 bg-transparent focus:outline-none focus:ring-1 focus:ring-sky-500 rounded px-2 py-1 -ml-2"/>
                                    <button onClick={() => handleDeleteText(text.id)} className="text-slate-400 hover:text-red-400 p-1"><TrashIcon className="w-4 h-4"/></button>
                                </div>
                                <textarea value={text.content} onChange={e => handleUpdateText(text.id, 'content', e.target.value)} maxLength={10000} rows={5} placeholder="Enter up to 10,000 characters of text..." className="w-full bg-slate-700/50 border border-slate-600 rounded-md p-2 text-slate-300 placeholder-slate-500 focus:ring-1 focus:ring-sky-500"/>
                            </div>
                        ))}
                    </div>
                    <button onClick={handleAddText} className="mt-4 flex items-center gap-2 text-sm text-sky-400 hover:text-sky-300"><PlusIcon className="w-4 h-4"/> Add Text Snippet</button>
                </ContentSection>

                <ContentSection title="URLs" icon={<LinkIcon className="w-5 h-5"/>}>
                     <div className="space-y-3">
                        {content.urls.map(url => (
                            <div key={url.id} className="flex items-center gap-2">
                                <input type="text" value={url.url} onChange={e => handleUpdateUrl(url.id, e.target.value)} placeholder="https://example.com" className="flex-grow bg-slate-700/50 border border-slate-600 rounded-md p-2 text-slate-300 focus:ring-1 focus:ring-sky-500"/>
                                <button className="text-sm bg-slate-600 hover:bg-slate-500 px-3 py-2 rounded-md transition">Fetch</button>
                                <button onClick={() => handleDeleteUrl(url.id)} className="text-slate-400 hover:text-red-400 p-2"><TrashIcon className="w-5 h-5"/></button>
                            </div>
                        ))}
                    </div>
                    <button onClick={handleAddUrl} className="mt-4 flex items-center gap-2 text-sm text-sky-400 hover:text-sky-300"><PlusIcon className="w-4 h-4"/> Add URL</button>
                </ContentSection>

                <ContentSection title="Site Data" icon={<GlobeAltIcon className="w-5 h-5"/>}>
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <label className="w-32 text-slate-400">sitemap.xml</label>
                            <input type="text" value={content.sitemapUrl} onChange={e => setContent(c => ({...c, sitemapUrl: e.target.value}))} placeholder="https://example.com/sitemap.xml" className="flex-grow bg-slate-700/50 border border-slate-600 rounded-md p-2 text-slate-300 focus:ring-1 focus:ring-sky-500"/>
                            <button className="text-sm bg-slate-600 hover:bg-slate-500 px-3 py-2 rounded-md transition">Crawl</button>
                        </div>
                         <div className="flex items-center gap-2">
                            <label className="w-32 text-slate-400">robots.txt</label>
                            <input type="text" value={content.robotsTxtUrl} onChange={e => setContent(c => ({...c, robotsTxtUrl: e.target.value}))} placeholder="https://example.com/robots.txt" className="flex-grow bg-slate-700/50 border border-slate-600 rounded-md p-2 text-slate-300 focus:ring-1 focus:ring-sky-500"/>
                        </div>
                    </div>
                </ContentSection>

                 <ContentSection title="File Uploads" icon={<CloudArrowUpIcon className="w-5 h-5"/>}>
                    <div className="space-y-2">
                        {content.files.map(file => (
                            <div key={file.id} className="flex justify-between items-center bg-slate-900/50 p-2 rounded-md">
                                <div className="text-sm">
                                    <p className="font-medium text-slate-200">{file.name}</p>
                                    <p className="text-slate-400">{file.type} - {formatBytes(file.size)}</p>
                                </div>
                                <button onClick={() => handleDeleteFile(file.id)} className="text-slate-400 hover:text-red-400 p-1"><TrashIcon className="w-4 h-4"/></button>
                            </div>
                        ))}
                    </div>
                    <input type="file" multiple ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                    <button onClick={() => fileInputRef.current?.click()} className="mt-4 bg-sky-600 hover:bg-sky-500 text-white font-medium py-2 px-4 rounded-lg text-sm transition">Browse Files</button>
                 </ContentSection>

                <ContentSection title="Integrations" icon={<Cog6ToothIcon className="w-5 h-5"/>}>
                    <div className="space-y-4">
                        {/* Notion */}
                        <div className="flex items-center gap-3">
                            <label className="w-24 text-slate-300 font-medium">Notion</label>
                            <input type="text" placeholder="Notion page or database link" value={content.integrations.notion.source} onChange={e => setContent(c => ({...c, integrations: {...c.integrations, notion: {...c.integrations.notion, source: e.target.value}}}))} className="flex-grow bg-slate-700/50 border border-slate-600 rounded-md p-2 text-slate-300 focus:ring-1 focus:ring-sky-500"/>
                            <button onClick={() => setContent(c => ({...c, integrations: {...c.integrations, notion: {...c.integrations.notion, connected: !c.integrations.notion.connected}}}))} className={`px-4 py-2 rounded-md text-sm font-medium transition ${content.integrations.notion.connected ? 'bg-red-600 hover:bg-red-500' : 'bg-slate-600 hover:bg-slate-500'}`}>
                                {content.integrations.notion.connected ? 'Disconnect' : 'Connect'}
                            </button>
                        </div>
                        {/* Google Drive */}
                         <div className="flex items-center gap-3">
                            <label className="w-24 text-slate-300 font-medium">Google Drive</label>
                            <input type="text" placeholder="Folder or Document link" value={content.integrations.googleDrive.source} onChange={e => setContent(c => ({...c, integrations: {...c.integrations, googleDrive: {...c.integrations.googleDrive, source: e.target.value}}}))} className="flex-grow bg-slate-700/50 border border-slate-600 rounded-md p-2 text-slate-300 focus:ring-1 focus:ring-sky-500"/>
                            <button onClick={() => setContent(c => ({...c, integrations: {...c.integrations, googleDrive: {...c.integrations.googleDrive, connected: !c.integrations.googleDrive.connected}}}))} className={`px-4 py-2 rounded-md text-sm font-medium transition ${content.integrations.googleDrive.connected ? 'bg-red-600 hover:bg-red-500' : 'bg-slate-600 hover:bg-slate-500'}`}>
                                {content.integrations.googleDrive.connected ? 'Disconnect' : 'Connect'}
                            </button>
                        </div>
                    </div>
                </ContentSection>
            </div>
            
            <ConfirmationModal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} onConfirm={confirmDelete} title="Confirm Deletion" message={`Are you sure you want to permanently delete "${kb.name}"? All its content will be lost.`} confirmText="Delete Forever" />
        </div>
    );
};

// --- SUB-COMPONENTS & HELPERS ---
const ContentSection: React.FC<{title: string, icon: React.ReactNode, children: React.ReactNode}> = ({title, icon, children}) => (
    <div className="bg-slate-800/50 rounded-lg border border-slate-700">
        <h2 className="text-lg font-semibold text-slate-200 p-4 border-b border-slate-700 flex items-center gap-3">{icon} {title}</h2>
        <div className="p-4">{children}</div>
    </div>
)

const StatCard: React.FC<{title: string, value: string | number, icon: React.ReactNode}> = ({title, value, icon}) => (
    <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700 flex items-center gap-4">
        <div className="p-3 rounded-lg bg-sky-900/50 text-sky-400">{icon}</div>
        <div>
            <p className="text-sm text-slate-400">{title}</p>
            <p className="text-2xl font-bold text-slate-100">{value}</p>
        </div>
    </div>
);

const KnowledgeBaseCard: React.FC<{kb: KnowledgeBase, onView: () => void}> = ({kb, onView}) => {
    const Icon = ICONS[kb.icon] || BookOpenIcon;
    const color = COLORS[kb.color] || COLORS.sky;

    return (
        <div onClick={onView} className={`bg-slate-800 rounded-xl p-5 border-l-4 cursor-pointer transition-all duration-300 group ${color.hover} ${color.border}`}>
            <div className="flex justify-between items-start">
                <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-lg ${color.bg} flex-shrink-0 flex items-center justify-center text-white transition-transform duration-300 group-hover:scale-110`}>
                        <Icon className="w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-white">{kb.name}</h3>
                        <p className="text-gray-400 text-sm line-clamp-2">{kb.description}</p>
                    </div>
                </div>
            </div>
            <div className="mt-4 border-t border-slate-700 pt-4">
                <div className="flex flex-wrap gap-2 mb-3">
                    <span className="text-xs bg-slate-700 text-slate-300 px-2 py-1 rounded-full">{kb.category}</span>
                    <span className="text-xs bg-slate-700 text-slate-300 px-2 py-1 rounded-full">{kb.domain}</span>
                </div>
                <div className="flex justify-between text-xs text-gray-400">
                    <span>{kb.documentCount} items</span>
                    <span>Created: {new Date(kb.createdAt).toLocaleDateString()}</span>
                </div>
            </div>
        </div>
    )
}

const initialFormState: Omit<KnowledgeBase, 'id'|'createdAt'|'updatedAt'|'content'|'documentCount'> = { name: '', description: '', storageUsed: 0, icon: 'BookOpenIcon', color: 'sky', category: CATEGORIES[0], domain: DOMAINS[0] };
const KBModal: React.FC<{isOpen: boolean, onClose: () => void, onSave: (data: Omit<KnowledgeBase, 'id'|'createdAt'|'updatedAt'|'content'|'documentCount'>) => void, kbToEdit: KnowledgeBase | null}> = ({ isOpen, onClose, onSave, kbToEdit }) => {
    const [formData, setFormData] = useState(initialFormState);

    useEffect(() => {
        if(kbToEdit) {
            setFormData({
                name: kbToEdit.name,
                description: kbToEdit.description,
                storageUsed: kbToEdit.storageUsed,
                icon: kbToEdit.icon,
                color: kbToEdit.color,
                category: kbToEdit.category,
                domain: kbToEdit.domain,
            });
        } else {
            setFormData(initialFormState);
        }
    }, [kbToEdit, isOpen]);

    const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); onSave(formData); };
    if(!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
                <form onSubmit={handleSubmit}>
                    <div className="p-6 border-b border-slate-700"><h2 className="text-xl font-bold text-slate-100">{kbToEdit ? 'Edit' : 'Create'} Knowledge Base</h2></div>
                    <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
                        <input type="text" placeholder="Knowledge Base Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-900/70 border border-slate-600 rounded-md p-2 text-slate-200" required />
                        <textarea placeholder="Description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-slate-900/70 border border-slate-600 rounded-md p-2 text-slate-200" rows={3}></textarea>
                        <div className="flex gap-4">
                            <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full bg-slate-900/70 border border-slate-600 rounded-md p-2 text-slate-200">
                                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                            <select value={formData.domain} onChange={e => setFormData({...formData, domain: e.target.value})} className="w-full bg-slate-900/70 border border-slate-600 rounded-md p-2 text-slate-200">
                                {DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                        </div>
                        <div className="flex gap-4">
                            <select value={formData.icon} onChange={e => setFormData({...formData, icon: e.target.value})} className="w-full bg-slate-900/70 border border-slate-600 rounded-md p-2 text-slate-200">
                                {Object.keys(ICONS).map(iconName => <option key={iconName} value={iconName}>{iconName.replace('Icon', '')}</option>)}
                            </select>
                            <select value={formData.color} onChange={e => setFormData({...formData, color: e.target.value})} className="w-full bg-slate-900/70 border border-slate-600 rounded-md p-2 text-slate-200">
                                {Object.keys(COLORS).map(colorName => <option key={colorName} value={colorName}>{colorName.charAt(0).toUpperCase() + colorName.slice(1)}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="p-4 bg-slate-900/50 rounded-b-xl flex justify-end gap-4">
                        <button type="button" onClick={onClose} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg">Cancel</button>
                        <button type="submit" className="bg-sky-600 hover:bg-sky-500 text-white font-bold py-2 px-4 rounded-lg">Save</button>
                    </div>
                </form>
            </div>
        </div>
    )
};

const Toast: React.FC<{ message: string; isVisible: boolean }> = ({ message, isVisible }) => (
    <div className={`fixed bottom-5 right-5 bg-green-600 text-white py-2 px-5 rounded-lg shadow-xl transition-transform duration-300 z-50 ${isVisible ? 'translate-x-0' : 'translate-x-[120%]'}`}>
      <div className="flex items-center gap-2">
          <CheckIcon className="w-5 h-5" />
          <span>{message}</span>
      </div>
    </div>
);

export default KnowledgeStore;