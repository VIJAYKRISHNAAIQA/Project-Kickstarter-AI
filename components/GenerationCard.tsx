import React, { useState, useCallback, useEffect } from 'react';
import Spinner from './Spinner';
import { ClipboardIcon, CheckIcon, EditIcon, SaveIcon } from './IconComponents';

interface GenerationCardProps {
  title: string;
  icon: React.ReactNode;
  isLoading: boolean;
  isEditable?: boolean;
  content?: string;
  onContentChange?: (newContent: string) => void;
  children: React.ReactNode;
}

const GenerationCard: React.FC<GenerationCardProps> = ({ title, icon, isLoading, isEditable = false, content = '', onContentChange, children }) => {
  const [isCopied, setIsCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(content);

  useEffect(() => {
    setEditedContent(content);
  }, [content]);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(content);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  }, [content]);

  const handleSave = () => {
    if (onContentChange) {
      onContentChange(editedContent);
    }
    setIsEditing(false);
  };
  
  const CardButton: React.FC<{onClick: () => void; children: React.ReactNode}> = ({onClick, children}) => (
    <button onClick={onClick} className="flex items-center space-x-1.5 text-xs text-slate-400 hover:text-sky-400 transition-colors duration-200">
        {children}
    </button>
  );

  return (
    <div className="bg-slate-800/50 rounded-xl shadow-lg border border-slate-700 print-card">
      <div className="p-4 border-b border-slate-700 flex items-center justify-between print-card-header">
        <div className="flex items-center space-x-3">
          <div className="text-sky-400">{icon}</div>
          <h3 className="text-lg font-semibold text-slate-200">{title}</h3>
        </div>
        {!isLoading && (
            <div className="flex items-center space-x-4 no-print">
                {isEditable && !isEditing && (
                    <CardButton onClick={() => setIsEditing(true)}>
                        <EditIcon className="w-4 h-4" />
                        <span>Edit</span>
                    </CardButton>
                )}
                {isEditable && isEditing && (
                     <CardButton onClick={handleSave}>
                        <SaveIcon className="w-4 h-4" />
                        <span>Save</span>
                    </CardButton>
                )}
                <CardButton onClick={handleCopy}>
                    {isCopied ? <CheckIcon className="w-4 h-4 text-green-400"/> : <ClipboardIcon className="w-4 h-4"/>}
                    <span>{isCopied ? 'Copied!' : 'Copy'}</span>
                </CardButton>
            </div>
        )}
      </div>
      <div className="p-6 min-h-[150px] print-card-body">
        {isLoading ? <Spinner /> : (
            isEditable && isEditing ? (
                <textarea
                    value={editedContent}
                    onChange={(e) => setEditedContent(e.target.value)}
                    className="w-full h-64 bg-slate-900/70 border border-slate-600 rounded-md p-4 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition duration-200 text-slate-200 placeholder-slate-500 prose prose-invert prose-sm"
                />
            ) : (
                <div className="prose prose-invert prose-sm max-w-none">{children}</div>
            )
        )}
      </div>
    </div>
  );
};

export default GenerationCard;