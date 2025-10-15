import React from 'react';

interface ConfirmationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    confirmButtonClass?: string;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    confirmButtonClass = 'bg-red-600 hover:bg-red-500'
}) => {
    if(!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                <div className="p-6">
                    <h3 className="text-xl font-bold text-slate-100">{title}</h3>
                    <p className="text-slate-400 mt-2">{message}</p>
                </div>
                 <div className="p-4 bg-slate-900/50 rounded-b-xl flex justify-end gap-4">
                    <button onClick={onClose} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition">{cancelText}</button>
                    <button onClick={onConfirm} className={`${confirmButtonClass} text-white font-bold py-2 px-4 rounded-lg transition`}>{confirmText}</button>
                </div>
            </div>
        </div>
    )
};

export default ConfirmationModal;
