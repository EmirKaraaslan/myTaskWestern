import React, { useState, useEffect } from 'react';
import { X, Calendar, FileText, Type } from 'lucide-react';

export function TaskDetailsModal({ isOpen, onClose, onSave, task }) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [dueDate, setDueDate] = useState('');

    useEffect(() => {
        if (task) {
            setTitle(task.title || '');
            setDescription(task.description || '');
            setDueDate(task.due_date ? task.due_date.split('T')[0] : '');
        } else {
            setTitle('');
            setDescription('');
            setDueDate('');
        }
    }, [task, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({
            id: task ? task.id : null,
            title,
            description,
            due_date: dueDate || null
        });
        onClose();
    };

    return (
        <div className="modal-overlay">
            <div className="modal-paper animate-fade-in">
                <button className="close-btn" onClick={onClose}><X size={24} /></button>

                <h2 className="modal-title">{task ? 'WANTED: UPDATE' : 'WANTED: NEW BOUNTY'}</h2>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label><Type size={16} /> Bounty Title</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g. Catch the Dalton Brothers"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label><FileText size={16} /> Description</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Details about the job..."
                            rows={4}
                        />
                    </div>

                    <div className="form-group">
                        <label><Calendar size={16} /> Deadline</label>
                        <input
                            type="date"
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                        />
                    </div>

                    <div className="modal-actions">
                        <button type="submit" className="save-btn">
                            {task ? 'Update Poster' : 'Post Reward'}
                        </button>
                    </div>
                </form>

                <div className="nails">
                    <span className="nail tl"></span>
                    <span className="nail tr"></span>
                    <span className="nail bl"></span>
                    <span className="nail br"></span>
                </div>
            </div>

            <style>{`
                .modal-overlay {
                    position: fixed;
                    top: 0; left: 0; right: 0; bottom: 0;
                    background: rgba(0, 0, 0, 0.6);
                    backdrop-filter: blur(4px);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 1000;
                    padding: 1rem;
                }
                
                .modal-paper {
                    background: #f4ebd0;
                    width: 100%;
                    max-width: 500px;
                    padding: 2rem;
                    position: relative;
                    box-shadow: 0 10px 25px rgba(0,0,0,0.5);
                    border: 1px solid #d7ccc8;
                    transform: rotate(1deg);
                }
                
                .modal-paper::after {
                    content: '';
                    position: absolute;
                    top: 10px; left: 10px; right: 10px; bottom: 10px;
                    border: 2px solid #3e2723;
                    pointer-events: none;
                }

                .close-btn {
                    position: absolute;
                    top: 10px;
                    right: 15px;
                    background: transparent;
                    border: none;
                    color: #8b4513;
                    z-index: 10;
                    opacity: 0.7;
                    transition: opacity 0.2s;
                }
                
                .close-btn:hover {
                    opacity: 1;
                    transform: scale(1.1);
                }

                .modal-title {
                    text-align: center;
                    font-size: 2rem;
                    border-bottom: 2px dashed #8b4513;
                    margin: 0 0 1.5rem 0;
                    padding-bottom: 0.5rem;
                    color: #3e2723;
                }

                .form-group {
                    margin-bottom: 1.25rem;
                    position: relative;
                    z-index: 2;
                }

                .form-group label {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    margin-bottom: 0.5rem;
                    font-weight: 700;
                    color: #5d4037;
                    font-size: 0.9rem;
                    text-transform: uppercase;
                }

                .form-group input, .form-group textarea {
                    width: 100%;
                    padding: 0.75rem;
                    background: rgba(255, 255, 255, 0.4);
                    border: 1px solid #8d6e63;
                    font-family: var(--font-body);
                    font-size: 1rem;
                    color: #3e2723;
                    border-radius: 2px;
                }
                
                .form-group input:focus, .form-group textarea:focus {
                    background: white;
                    border-color: #3e2723;
                    box-shadow: 0 0 0 2px rgba(139, 69, 19, 0.1);
                }

                .modal-actions {
                    display: flex;
                    justify-content: flex-end;
                    margin-top: 2rem;
                    position: relative;
                    z-index: 2;
                }

                .save-btn {
                    background: #3e2723;
                    color: #f4ebd0;
                    padding: 0.75rem 2rem;
                    font-size: 1.1rem;
                    box-shadow: 3px 3px 0 #8d6e63;
                    transition: all 0.1s;
                }
                
                .save-btn:hover {
                    transform: translate(1px, 1px);
                    box-shadow: 2px 2px 0 #8d6e63;
                    background: #5d4037;
                }
                
                .save-btn:active {
                    transform: translate(3px, 3px);
                    box-shadow: none;
                }
                
                .nail {
                    position: absolute;
                    width: 12px;
                    height: 12px;
                    background: radial-gradient(#5d4037 30%, #3e2723 100%);
                    border-radius: 50%;
                    box-shadow: 1px 1px 2px rgba(0,0,0,0.5);
                    z-index: 1;
                }
                .tl { top: 15px; left: 15px; }
                .tr { top: 15px; right: 15px; }
                .bl { bottom: 15px; left: 15px; }
                .br { bottom: 15px; right: 15px; }
            `}</style>
        </div>
    );
}
