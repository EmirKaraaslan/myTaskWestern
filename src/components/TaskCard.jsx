import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, X } from 'lucide-react';

export function TaskCard({ task, deleteTask, onEdit }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: "Task",
      task,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleCardClick = (e) => {
    // Prevent editing if clicking delete or drag handle
    if (e.target.closest('.delete-btn') || e.target.closest('.drag-handle')) return;
    onEdit(task);
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="task-card dragging"
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="task-card"
      onClick={handleCardClick}
    >
      <div className="task-content">
        <p>{task.title}</p>
        {(task.due_date || task.description) && (
          <div className="task-badges">
            {task.description && <span className="badge" title="Has description">📝</span>}
            {task.due_date && <span className="badge" title={`Due: ${new Date(task.due_date).toLocaleDateString()}`}>📅</span>}
          </div>
        )}
      </div>
      <div className="task-actions">
        <button
          onClick={(e) => { e.stopPropagation(); deleteTask(task.id); }}
          className="delete-btn"
          aria-label="Delete task"
        >
          <X size={18} />
        </button>
        <div
          {...attributes}
          {...listeners}
          className="drag-handle"
        >
          <GripVertical size={18} />
        </div>
      </div>

      <style>{`
        .task-card {
          background-color: #fff;
          background-image: repeating-linear-gradient(#fff 0px, #fff 24px, #e0e0e0 25px);
          padding: 1rem;
          box-shadow: 2px 2px 4px rgba(0,0,0,0.2);
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 1rem;
          border: 1px solid #d7ccc8;
          transition: transform 0.2s;
          position: relative;
          transform: rotate(-0.5deg);
          cursor: pointer;
        }
        
        /* Tape effect */
        .task-card::before {
            content: '';
            position: absolute;
            top: -10px;
            left: 50%;
            transform: translateX(-50%) rotate(2deg);
            width: 80px;
            height: 25px;
            background: rgba(255, 255, 255, 0.4);
            border: 1px solid rgba(255, 255, 255, 0.2);
            box-shadow: 0 1px 2px rgba(0,0,0,0.1);
            backdrop-filter: blur(1px);
        }

        .task-card:hover {
          transform: rotate(0deg) scale(1.02);
          box-shadow: 3px 3px 6px rgba(0,0,0,0.25);
          z-index: 10;
        }

        .task-card.dragging {
          opacity: 0.5;
          background: #f4ebd0;
          border: 2px dashed #8b4513;
          box-shadow: none;
        }

        .task-content {
          flex: 1;
        }
        
        .task-content p {
            margin: 0;
            font-family: 'Indie Flower', cursive; /* Or just inherit body font */
            font-weight: 500;
            color: #3e2723;
            line-height: 25px; /* Matches line height of bg */
        }

        .task-actions {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          opacity: 0;
          transition: opacity 0.2s;
        }

        .task-card:hover .task-actions {
          opacity: 1;
        }

        @media (max-width: 768px) {
            .task-actions { opacity: 1; }
        }

        .delete-btn {
          background: transparent;
          color: #b22222; 
          padding: 2px;
          border: none;
        }
        
        .delete-btn:hover {
          color: #ff0000;
          transform: scale(1.2);
        }

        .drag-handle {
          cursor: grab;
          color: #8d6e63;
        }
        
        .drag-handle:active {
            cursor: grabbing;
        }
        
        .drag-handle:hover {
            color: #3e2723;
        }
      `}</style>
    </div>
  );
}
