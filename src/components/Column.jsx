import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { TaskCard } from './TaskCard';

export function Column({ id, title, tasks, deleteTask, onEditTask }) {
  const { setNodeRef, isOver } = useDroppable({
    id: id,
    data: {
      type: "Column",
      columnId: id,
    }
  });

  return (
    <div
      ref={setNodeRef}
      className={`column ${isOver ? 'over' : ''}`}
    >
      <div className="column-header">
        <h2>{title}</h2>
        <span className="task-count">{tasks.length}</span>
      </div>

      <div className="column-content">
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              deleteTask={deleteTask}
              onEdit={onEditTask}
            />
          ))}
        </SortableContext>
        {tasks.length === 0 && (
          <div className="empty-placeholder">
            No Bounties Here
          </div>
        )}
      </div>

      <style>{`
        .column {
          background: #f4ebd0;
          border: 2px solid #8b4513;
          border-radius: 4px;
          padding: 1rem;
          display: flex;
          flex-direction: column;
          height: 100%;
          min-width: 320px;
          max-width: 380px;
          box-shadow: 4px 4px 8px rgba(0,0,0,0.3);
          position: relative;
        }
        
        /* Pin effect */
        .column::before {
            content: '';
            position: absolute;
            top: -10px;
            left: 50%;
            transform: translateX(-50%);
            width: 16px;
            height: 16px;
            background: radial-gradient(circle at 30% 30%, #cd853f, #8b4513);
            border-radius: 50%;
            box-shadow: 1px 2px 3px rgba(0,0,0,0.3);
            z-index: 2;
        }

        .column.over {
          background: #fff8e1;
          border-color: #cd853f;
          transform: scale(1.02);
        }

        .column-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
          padding-bottom: 0.5rem;
          border-bottom: 2px dashed #8b4513;
        }

        .column-header h2 {
          font-size: 1.25rem;
          margin: 0;
          color: #3e2723;
        }

        .task-count {
          background: #3e2723;
          color: #f4ebd0;
          padding: 0.2rem 0.6rem;
          border-radius: 50%;
          font-family: var(--font-heading);
          font-size: 0.9rem;
        }

        .column-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          overflow-y: auto;
          min-height: 150px;
          padding-right: 4px;
        }

        .empty-placeholder {
          text-align: center;
          padding: 3rem 1rem;
          color: #8d6e63;
          border: 2px dashed #8d6e63;
          border-radius: 4px;
          font-family: var(--font-heading);
          opacity: 0.6;
          margin-top: auto;
          margin-bottom: auto;
        }
      `}</style>
    </div>
  );
}
