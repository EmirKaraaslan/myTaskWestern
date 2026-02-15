import React from 'react';
import { Plus } from 'lucide-react';

export function NewTaskForm({ onOpenModal }) {
  return (
    <div className="new-task-container">
      <button onClick={onOpenModal} className="add-task-btn">
        <Plus size={20} />
        Post New Reward
      </button>

      <style>{`
        .new-task-container {
            display: flex;
            justify-content: center;
            width: 100%;
            margin-bottom: 2rem;
        }

        .add-task-btn {
            background: #3e2723;
            color: #f4ebd0;
            border: 2px solid #5d4037;
            padding: 0.75rem 2rem;
            font-size: 1.1rem;
            font-weight: 700;
            display: flex;
            align-items: center;
            gap: 0.75rem;
            box-shadow: 0 4px 6px rgba(0,0,0,0.3);
            transition: all 0.2s;
            position: relative;
        }
        
        /* Decorative sides */
        .add-task-btn::before, .add-task-btn::after {
            content: '★';
            color: #cd853f;
            font-size: 0.8rem;
            margin: 0 0.5rem;
        }

        .add-task-btn:hover {
            transform: translateY(-2px);
            background: #5d4037;
            box-shadow: 0 6px 8px rgba(0,0,0,0.4);
        }
        
        .add-task-btn:active {
            transform: translateY(0);
        }
      `}</style>
    </div>
  );
}
