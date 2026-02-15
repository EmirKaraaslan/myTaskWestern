import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    DndContext,
    closestCorners,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragOverlay,
    defaultDropAnimationSideEffects
} from '@dnd-kit/core';
import {
    arrayMove,
    sortableKeyboardCoordinates
} from '@dnd-kit/sortable';
import { LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

import { Column } from './Column';
import { TaskCard } from './TaskCard';
import { NewTaskForm } from './NewTaskForm';
import { TaskDetailsModal } from './TaskDetailsModal';

const COLUMNS = [
    { id: 'todo', title: 'Start' },
    { id: 'in-progress', title: 'Riding' },
    { id: 'done', title: 'Finished' }
];

export function KanbanBoard() {
    const [tasks, setTasks] = useState([]);
    const [activeId, setActiveId] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const { user, logout } = useAuth();

    useEffect(() => {
        fetch('http://localhost:3001/api/tasks', {
            headers: {
                'Authorization': `Bearer ${user.token}`
            }
        })
            .then(res => {
                if (res.status === 401 || res.status === 403) {
                    logout();
                    return [];
                }
                return res.json();
            })
            .then(data => {
                if (Array.isArray(data)) {
                    setTasks(data);
                }
                setIsLoading(false);
            })
            .catch(err => {
                console.error("Failed to fetch tasks", err);
                setIsLoading(false);
            });
    }, [user, logout]);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5
            }
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentTask, setCurrentTask] = useState(null);

    const handleOpenModal = (task = null) => {
        setCurrentTask(task);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setCurrentTask(null);
    };

    const handleSaveTask = async (taskData) => {
        try {
            if (taskData.id) {
                // Update existing
                await updateTaskDetails(taskData);
            } else {
                // Create new
                await addTask(taskData);
            }
        } catch (error) {
            console.error("Save failed", error);
            alert("Failed to save bounty. Check console for details.");
        }
        handleCloseModal();
    };

    const addTask = async (taskData) => {
        try {
            const res = await fetch('http://localhost:3001/api/tasks', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user.token}`
                },
                body: JSON.stringify({
                    title: taskData.title,
                    description: taskData.description,
                    due_date: taskData.due_date
                }),
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || 'Failed to create task');
            }

            const newTask = await res.json();
            setTasks(prev => [...prev, newTask]);
        } catch (err) {
            console.error("Failed to add task", err);
            throw err; // Re-throw to be caught by handleSaveTask
        }
    };

    const updateTaskDetails = async (taskData) => {
        try {
            const res = await fetch(`http://localhost:3001/api/tasks/${taskData.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user.token}`
                },
                body: JSON.stringify({
                    title: taskData.title,
                    description: taskData.description,
                    due_date: taskData.due_date
                }),
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || 'Failed to update task');
            }

            setTasks(prev => prev.map(t =>
                t.id === taskData.id
                    ? { ...t, title: taskData.title, description: taskData.description, due_date: taskData.due_date }
                    : t
            ));
        } catch (err) {
            console.error("Failed to update task details", err);
            throw err;
        }
    };

    // Existing functions...
    const deleteTask = async (id) => {
        if (window.confirm("Are you sure you want to tear down this bounty?")) {
            try {
                await fetch(`http://localhost:3001/api/tasks/${id}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${user.token}`
                    }
                });
                setTasks(tasks.filter(t => t.id !== id));
            } catch (err) {
                console.error("Failed to delete task", err);
            }
        }
    };

    const updateTaskStatus = async (id, status) => {
        try {
            await fetch(`http://localhost:3001/api/tasks/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user.token}`
                },
                body: JSON.stringify({ status }),
            });
        } catch (err) {
            console.error("Failed to update task status", err);
        }
    };

    const getTaskPos = (id) => tasks.findIndex(task => task.id === id);

    const handleDragStart = (event) => {
        setActiveId(event.active.id);
    };

    const handleDragOver = (event) => {
        const { active, over } = event;
        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        if (activeId === overId) return;

        const isActiveTask = active.data.current?.type === "Task";
        const isOverTask = over.data.current?.type === "Task";

        if (!isActiveTask) return;

        if (isActiveTask && isOverTask) {
            setTasks((tasks) => {
                const activeIndex = tasks.findIndex((t) => t.id === activeId);
                const overIndex = tasks.findIndex((t) => t.id === overId);

                if (tasks[activeIndex].status !== tasks[overIndex].status) {
                    const newStatus = tasks[overIndex].status;
                    const newTasks = [...tasks];
                    newTasks[activeIndex].status = newStatus;
                    updateTaskStatus(activeId, newStatus);
                    return arrayMove(newTasks, activeIndex, overIndex - 1);
                }

                return arrayMove(tasks, activeIndex, overIndex);
            });
        }

        const isOverColumn = over.data.current?.type === "Column";
        if (isActiveTask && isOverColumn) {
            setTasks((tasks) => {
                const activeIndex = tasks.findIndex((t) => t.id === activeId);
                if (tasks[activeIndex].status !== over.id) {
                    const newTasks = [...tasks];
                    newTasks[activeIndex] = { ...newTasks[activeIndex], status: over.id };
                    updateTaskStatus(activeId, over.id);
                    return arrayMove(newTasks, activeIndex, activeIndex);
                }
                return tasks;
            });
        }
    };

    const handleDragEnd = (event) => {
        setActiveId(null);
        const { active, over } = event;
        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        const isActiveTask = active.data.current?.type === "Task";
        const isOverTask = over.data.current?.type === "Task";

        setTasks((tasks) => {
            const activeIndex = getTaskPos(activeId);

            if (isOverTask) {
                const overIndex = getTaskPos(overId);
                if (tasks[activeIndex].status !== tasks[overIndex].status) {
                    const newStatus = tasks[overIndex].status;
                    const newTasks = [...tasks];
                    newTasks[activeIndex] = { ...newTasks[activeIndex], status: newStatus };
                    updateTaskStatus(activeId, newStatus);
                    return arrayMove(newTasks, activeIndex, overIndex);
                }
                return arrayMove(tasks, activeIndex, overIndex);
            }

            return tasks;
        });
    };

    const dropAnimation = {
        sideEffects: defaultDropAnimationSideEffects({
            styles: {
                active: {
                    opacity: '0.6',
                },
            },
        }),
    };

    const getTasksByStatus = (status) => {
        return tasks.filter(task => task.status === status);
    };

    const activeTask = activeId ? tasks.find(t => t.id === activeId) : null;

    if (isLoading) {
        return (
            <div className="loading-screen">
                <div className="spinner"></div>
                <p style={{ fontFamily: 'var(--font-heading)', marginTop: '1rem' }}>Saddling Up...</p>
                <style>{`
                .loading-screen {
                    height: 100vh;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    color: var(--color-primary);
                    background: var(--color-bg);
                }
                .spinner {
                    width: 50px;
                    height: 50px;
                    border: 6px solid var(--color-surface);
                    border-top: 6px solid var(--color-primary);
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                }
                @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
            `}</style>
            </div>
        );
    }

    return (
        <div className="kanban-board">
            <header className="board-header">
                <div className="header-sign">
                    <h1>TOWN HALL • JOBS</h1>
                </div>

                <div className="user-controls">
                    <Link to="/profile" className="user-badge" style={{ textDecoration: 'none', cursor: 'pointer' }}>
                        {user.profile_pic ? (
                            <img
                                src={`http://localhost:3001${user.profile_pic}`}
                                alt="Profile"
                                className="nav-profile-pic"
                            />
                        ) : (
                            <User size={18} />
                        )}
                        <span>Sheriff {user.username}</span>
                    </Link>
                    <button onClick={logout} className="logout-btn" title="Leave Town">
                        <LogOut size={18} />
                        Ride Off
                    </button>
                </div>
            </header>

            <main className="board-main">
                <div className="controls-area">
                    <NewTaskForm onOpenModal={() => handleOpenModal(null)} />
                </div>

                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCorners}
                    onDragStart={handleDragStart}
                    onDragOver={handleDragOver}
                    onDragEnd={handleDragEnd}
                >
                    <div className="board-columns">
                        {COLUMNS.map(col => (
                            <Column
                                key={col.id}
                                id={col.id}
                                title={col.title}
                                tasks={getTasksByStatus(col.id)}
                                deleteTask={deleteTask}
                                onEditTask={handleOpenModal}
                            />
                        ))}
                    </div>

                    <DragOverlay dropAnimation={dropAnimation}>
                        {activeTask ? <TaskCard task={activeTask} /> : null}
                    </DragOverlay>
                </DndContext>
            </main>

            <TaskDetailsModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveTask}
                task={currentTask}
            />

            <style>{`
            .kanban-board {
                display: flex;
                flex-direction: column;
                min-height: 100vh;
                width: 100%;
                background-image: 
                    linear-gradient(rgba(0,0,0,0.2), rgba(0,0,0,0.2)),
                    url("https://www.transparenttextures.com/patterns/wood-pattern.png");
                background-size: cover;
                background-attachment: fixed;
            }

            .board-header {
                width: 100%;
                padding: 1rem 2rem;
                background: #3e2723;
                border-bottom: 4px solid #5d4037;
                display: flex;
                justify-content: space-between;
                align-items: center;
                box-shadow: 0 4px 6px rgba(0,0,0,0.3);
                z-index: 10;
            }

            .header-sign {
                background: #f4ebd0;
                padding: 0.5rem 1.5rem;
                border: 2px solid #8b4513;
                border-radius: 4px;
                box-shadow: inset 0 0 10px rgba(0,0,0,0.2);
                transform: rotate(-1deg);
                flex-shrink: 0;
            }
            
            .header-sign h1 {
                margin: 0;
                font-size: 1.5rem;
                color: #3e2723;
                text-shadow: 1px 1px 0px rgba(0,0,0,0.1);
                white-space: nowrap;
            }

            .user-controls {
                display: flex;
                align-items: center;
                gap: 1.5rem;
            }

            .user-badge {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                font-family: var(--font-heading);
                color: #f4ebd0;
                font-size: 1.1rem;
            }

            .nav-profile-pic {
                width: 32px;
                height: 32px;
                border-radius: 50%;
                object-fit: cover;
                border: 2px solid #8b4513;
                background: #f4ebd0;
            }

            .logout-btn {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                background: #8b4513;
                border: 2px solid #5d4037;
                padding: 0.5rem 1rem;
                color: #f4ebd0;
                font-family: var(--font-heading);
                font-size: 0.9rem;
                transition: all 0.2s;
                white-space: nowrap;
            }

            .logout-btn:hover {
                background: #a0522d;
                transform: translateY(-2px);
            }

            .board-main {
                flex: 1;
                display: flex;
                flex-direction: column;
                padding: 2rem;
                overflow-x: auto;
                gap: 2rem;
                width: 100%;
            }

            .controls-area {
                display: flex;
                justify-content: center;
                width: 100%;
                margin-bottom: 1rem;
            }

            .board-columns {
                display: flex;
                gap: 2rem;
                flex: 1;
                min-width: 100%; /* Ensures container spans width */
                justify-content: center; /* Center columns if they don't fill screen */
                align-items: flex-start;
                padding-bottom: 2rem;
            }
            
            /* Responsive Design */
            @media (max-width: 900px) {
                .board-header {
                    flex-direction: column;
                    gap: 1rem;
                    padding: 1rem;
                }
                
                .header-sign {
                    transform: rotate(0deg);
                    width: 100%;
                    display: flex;
                    justify-content: center;
                }

                .user-controls {
                    width: 100%;
                    justify-content: center;
                    flex-wrap: wrap;
                    gap: 1rem;
                }

                .board-columns {
                    flex-direction: column;
                    align-items: center;
                    height: auto;
                    justify-content: flex-start;
                }
                
                .board-main {
                    padding: 1rem;
                    height: auto;
                    overflow-y: auto; /* Allow vertical scroll on main body */
                }
            }
            
            @media (max-width: 480px) {
                 .header-sign h1 {
                    font-size: 1.2rem;
                 }
                 
                 .user-badge span {
                    display: none; /* Hide name on very small screens */
                 }
                 
                 .logout-btn {
                    padding: 0.4rem 0.8rem;
                    font-size: 0.8rem;
                 }
            }
        `}</style>
        </div>
    );
}
