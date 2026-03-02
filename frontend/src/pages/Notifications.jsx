import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { Bell, Trash2, BookOpen, Calendar, AlertCircle, CheckCircle } from 'lucide-react';

const Notifications = () => {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchNotifications = async () => {
        try {
            const res = await api.get('/notifications/my');
            setNotifications(res.data);
        } catch (err) {
            toast.error('Erreur lors du chargement des notifications.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const handleMarkAsRead = async (id) => {
        try {
            await api.put(`/notifications/${id}/read`);
            setNotifications(notifications.map(n => 
                n.id === id ? { ...n, isRead: true } : n
            ));
        } catch (err) {
            toast.error('Erreur lors de la mise à jour.');
        }
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/notifications/${id}`);
            setNotifications(notifications.filter(n => n.id !== id));
            toast.success('Notification supprimée.');
        } catch (err) {
            toast.error('Erreur lors de la suppression.');
        }
    };

    if (isLoading) return <div className="loading-state">Chargement des notifications...</div>;

    const unread = notifications.filter(n => !n.isRead);
    const read = notifications.filter(n => n.isRead);

    return (
        <div className="notifications-page">
            <header className="page-header">
                <h1 className="page-title">
                    <Bell size={32} />
                    Notifications
                </h1>
                <p className="text-muted">Recevez les demandes de retour de livres et autres notifications.</p>
            </header>

            <section className="notifications-section card">
                {unread.length > 0 && (
                    <div className="unread-section">
                        <div className="section-header">
                            <h2 className="section-title unread-title">
                                <AlertCircle size={20} />
                                Non lues ({unread.length})
                            </h2>
                        </div>
                        <div className="notifications-list">
                            {unread.map(notification => (
                                <div key={notification.id} className="notification-item unread">
                                    <div className="notification-content">
                                        <h3 className="notification-title">{notification.title}</h3>
                                        <p className="notification-message">{notification.message}</p>
                                        <div className="notification-meta">
                                            <span className="notification-date">
                                                <Calendar size={12} />
                                                {new Date(notification.createdAt).toLocaleDateString()}
                                            </span>
                                            {notification.borrowing && (
                                                <span className="notification-book">
                                                    <BookOpen size={12} />
                                                    {notification.borrowing.book.title}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="notification-actions">
                                        <button 
                                            className="btn-icon btn-icon-primary"
                                            onClick={() => handleMarkAsRead(notification.id)}
                                            title="Marquer comme lue"
                                        >
                                            <CheckCircle size={18} />
                                        </button>
                                        <button 
                                            className="btn-icon btn-icon-danger"
                                            onClick={() => handleDelete(notification.id)}
                                            title="Supprimer"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {read.length > 0 && (
                    <div className="read-section">
                        <div className="section-header">
                            <h2 className="section-title">
                                <CheckCircle size={20} />
                                Lues ({read.length})
                            </h2>
                        </div>
                        <div className="notifications-list">
                            {read.map(notification => (
                                <div key={notification.id} className="notification-item read">
                                    <div className="notification-content">
                                        <h3 className="notification-title">{notification.title}</h3>
                                        <p className="notification-message">{notification.message}</p>
                                        <div className="notification-meta">
                                            <span className="notification-date">
                                                <Calendar size={12} />
                                                {new Date(notification.createdAt).toLocaleDateString()}
                                            </span>
                                            {notification.borrowing && (
                                                <span className="notification-book">
                                                    <BookOpen size={12} />
                                                    {notification.borrowing.book.title}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <button 
                                        className="btn-icon btn-icon-danger"
                                        onClick={() => handleDelete(notification.id)}
                                        title="Supprimer"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {notifications.length === 0 && (
                    <div className="empty-state">
                        <Bell size={48} className="text-muted" />
                        <p className="text-muted">Aucune notification pour le moment.</p>
                    </div>
                )}
            </section>

            <style>{`
                .notifications-page {
                    display: flex;
                    flex-direction: column;
                    gap: 2rem;
                    max-width: 800px;
                    margin: 0 auto;
                }
                .notifications-section {
                    padding: 0;
                    overflow: hidden;
                }
                .unread-section {
                    border-bottom: 1px solid var(--border);
                }
                .section-header {
                    padding: 1.5rem;
                    border-bottom: 1px solid var(--border);
                }
                .section-title {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    font-size: 1.125rem;
                    font-weight: 700;
                    margin: 0;
                    color: var(--text-muted);
                }
                .unread-title {
                    color: var(--primary);
                }
                .notifications-list {
                    display: flex;
                    flex-direction: column;
                }
                .notification-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    gap: 1rem;
                    padding: 1.5rem;
                    border-bottom: 1px solid var(--border);
                    transition: background 0.2s;
                }
                .notification-item.unread {
                    background: #f0f9ff;
                }
                .notification-item.read {
                    background: white;
                }
                .notification-item:last-child {
                    border-bottom: none;
                }
                .notification-content {
                    flex: 1;
                }
                .notification-title {
                    margin: 0 0 0.5rem;
                    font-size: 1rem;
                    font-weight: 600;
                    color: var(--primary);
                }
                .notification-message {
                    margin: 0 0 0.75rem;
                    font-size: 0.95rem;
                    color: var(--text);
                    line-height: 1.5;
                }
                .notification-meta {
                    display: flex;
                    gap: 1rem;
                    flex-wrap: wrap;
                }
                .notification-date,
                .notification-book {
                    display: flex;
                    align-items: center;
                    gap: 0.375rem;
                    font-size: 0.8rem;
                    color: var(--text-muted);
                }
                .notification-actions {
                    display: flex;
                    gap: 0.5rem;
                }
                .btn-icon {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 36px;
                    height: 36px;
                    padding: 0;
                    border-radius: 8px;
                    border: 1px solid transparent;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                .btn-icon-primary {
                    background: #eff6ff;
                    color: #3b82f6;
                    border-color: #dbeafe;
                }
                .btn-icon-primary:hover {
                    background: #dbeafe;
                }
                .btn-icon-danger {
                    background: #fef2f2;
                    color: #ef4444;
                    border-color: #fee2e2;
                }
                .btn-icon-danger:hover {
                    background: #fee2e2;
                }
                .empty-state {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: 4rem 2rem;
                    text-align: center;
                    color: var(--text-muted);
                    gap: 1rem;
                }
                .loading-state {
                    display: flex;
                    justify-content: center;
                    padding: 5rem;
                    color: var(--text-muted);
                }
            `}</style>
        </div>
    );
};

export default Notifications;
