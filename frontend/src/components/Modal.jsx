import React from 'react';
import { X } from 'lucide-react';

const Modal = ({ isOpen, title, message, onConfirm, onCancel, confirmText = 'Confirmer', cancelText = 'Annuler', isDanger = false }) => {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <button className="modal-close-btn" onClick={onCancel}>
                    <X size={20} />
                </button>
                
                <h2 className="modal-title">{title}</h2>
                <p className="modal-message">{message}</p>
                
                <div className="modal-actions">
                    <button className="btn btn-secondary" onClick={onCancel}>
                        {cancelText}
                    </button>
                    <button 
                        className={`btn ${isDanger ? 'btn-danger' : 'btn-primary'}`} 
                        onClick={onConfirm}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>

            <style>{`
                .modal-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0, 0, 0, 0.5);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 1000;
                }
                .modal-content {
                    background: white;
                    border-radius: 12px;
                    padding: 2rem;
                    max-width: 400px;
                    width: 90%;
                    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
                    position: relative;
                }
                .modal-close-btn {
                    position: absolute;
                    top: 1rem;
                    right: 1rem;
                    background: none;
                    border: none;
                    cursor: pointer;
                    color: var(--text-muted);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 0.5rem;
                    border-radius: 6px;
                    transition: all 0.2s ease;
                }
                .modal-close-btn:hover {
                    background: var(--bg-secondary);
                    color: var(--text);
                }
                .modal-title {
                    margin: 0 0 1rem;
                    font-size: 1.25rem;
                    font-weight: 700;
                    color: var(--primary);
                }
                .modal-message {
                    margin: 0 0 1.5rem;
                    font-size: 0.95rem;
                    color: var(--text-muted);
                    line-height: 1.5;
                }
                .modal-actions {
                    display: flex;
                    gap: 1rem;
                    justify-content: flex-end;
                }
                .modal-actions .btn {
                    min-width: 120px;
                    padding: 0.75rem;
                    font-size: 0.95rem;
                }
            `}</style>
        </div>
    );
};

export default Modal;
