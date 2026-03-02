import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { Search, RotateCcw, BookOpen, User, Hash, Package, ShoppingCart, Pencil, Trash2, Library, Clock } from 'lucide-react';
import Modal from '../components/Modal';

const Books = () => {
    const [books, setBooks] = useState([]);
    const [query, setQuery] = useState('');
    const [deleteModal, setDeleteModal] = useState({ isOpen: false, bookId: null, bookTitle: '' });
    const [isDeleting, setIsDeleting] = useState(false);
    const [selectedBook, setSelectedBook] = useState(null);
    const { user } = useAuth();
    const navigate = useNavigate();

    const fetchBooks = async (q = '') => {
        try {
            const res = q
                ? await api.get(`/books/search?q=${q}`)
                : await api.get('/books');
            setBooks(res.data);
        } catch (err) {
            toast.error('Erreur lors du chargement des livres.');
        }
    };

    useEffect(() => { fetchBooks(); }, []);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchBooks(query);
        }, 300);
        return () => clearTimeout(timeoutId);
    }, [query]);

    const handleSearch = (e) => {
        e.preventDefault();
        fetchBooks(query);
    };

    const handleBorrow = async (bookId) => {
        try {
            await api.post('/borrowings/borrow', { bookId });
            toast.success('Emprunt effectué !');
            fetchBooks(query);
        } catch (err) {
            toast.error(err.response?.data || 'Erreur lors de l\'emprunt.');
        }
    };

    const openDeleteModal = (id, title) => {
        setDeleteModal({ isOpen: true, bookId: id, bookTitle: title });
    };

    const confirmDelete = async () => {
        setIsDeleting(true);
        try {
            await api.delete(`/books/${deleteModal.bookId}`);
            toast.success('Livre supprimé.');
            setDeleteModal({ isOpen: false, bookId: null, bookTitle: '' });
            fetchBooks(query);
        } catch {
            toast.error('Erreur lors de la suppression.');
        } finally {
            setIsDeleting(false);
        }
    };

    const cancelDelete = () => {
        setDeleteModal({ isOpen: false, bookId: null, bookTitle: '' });
    };

    const closeDetailModal = () => {
        setSelectedBook(null);
    };

    return (
        <div className="books-page">
            <Modal
                isOpen={deleteModal.isOpen}
                title="Supprimer le livre"
                message={`Êtes-vous certain de vouloir supprimer "${deleteModal.bookTitle}" ? Cette action est irréversible.`}
                onConfirm={confirmDelete}
                onCancel={cancelDelete}
                confirmText="Supprimer"
                cancelText="Annuler"
                isDanger={true}
            />

            {selectedBook && (
                <div className="detail-modal-overlay" onClick={closeDetailModal}>
                    <div className="detail-modal-content" onClick={(e) => e.stopPropagation()}>
                        <button className="detail-modal-close" onClick={closeDetailModal}>
                            <span>&times;</span>
                        </button>
                        <div className="detail-modal-header">
                            <h2 className="detail-modal-title">{selectedBook.title}</h2>
                            <span className={`badge ${selectedBook.stock > 0 ? 'badge-success' : 'badge-error'}`}>
                                <Package size={12} />
                                Stock : {selectedBook.stock}
                            </span>
                        </div>
                        <div className="detail-modal-body">
                            <div className="detail-info">
                                <p><strong>Auteur :</strong> {selectedBook.author}</p>
                                <p><strong>ISBN :</strong> {selectedBook.isbn}</p>
                                <p><strong>Année :</strong> {selectedBook.year}</p>
                            </div>
                            {user?.role !== 'ADMIN' && (
                                <div className="borrowing-info-box">
                                    <div className="info-item">
                                        <Clock size={16} />
                                        <div>
                                            <p className="info-label">Durée d'emprunt</p>
                                            <p className="info-value">5 jours</p>
                                        </div>
                                    </div>
                                    <p className="borrowing-note">Le système enregistre automatiquement la date d'emprunt, et par défaut, le délai est de 5 jours avant le retour obligatoire.</p>
                                </div>
                            )}
                            {selectedBook.description && (
                                <div className="detail-description">
                                    <p><strong>Description :</strong></p>
                                    <p className="description-text">{selectedBook.description}</p>
                                </div>
                            )}
                        </div>
                        <div className="detail-modal-footer">
                            {user?.role !== 'ADMIN' && (
                                selectedBook.stock > 0 ? (
                                    <button
                                        className="btn btn-primary"
                                        onClick={() => {
                                            handleBorrow(selectedBook.id);
                                            closeDetailModal();
                                        }}
                                    >
                                        <ShoppingCart size={18} />
                                        Emprunter
                                    </button>
                                ) : (
                                    <button className="btn btn-secondary" disabled>
                                        Indisponible
                                    </button>
                                )
                            )}
                            {user?.role === 'ADMIN' && (
                                <>
                                    <button
                                        className="btn btn-secondary"
                                        onClick={() => {
                                            navigate(`/books/edit/${selectedBook.id}`);
                                            closeDetailModal();
                                        }}
                                    >
                                        <Pencil size={18} />
                                        Modifier
                                    </button>
                                    <button
                                        className="btn btn-danger"
                                        onClick={() => {
                                            openDeleteModal(selectedBook.id, selectedBook.title);
                                            closeDetailModal();
                                        }}
                                    >
                                        <Trash2 size={18} />
                                        Supprimer
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}

            <header className="page-header">
                <div>
                    <h1 className="page-title">
                        <Library size={32} />
                        Catalogue de la Bibliothèque
                    </h1>
                    <p className="text-muted">Découvrez et empruntez parmi nos {books.length} titres disponibles.</p>
                </div>
            </header>

            <section className="search-section card">
                <form onSubmit={handleSearch} className="search-form">
                    <div className="search-input-wrapper">
                        <Search className="search-icon" size={20} />
                        <input
                            className="input-field search-input"
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                            placeholder="Rechercher par titre, auteur ou ISBN..."
                        />
                    </div>
                    <button
                        className="btn btn-secondary"
                        type="button"
                        onClick={() => { setQuery(''); fetchBooks(); }}
                    >
                        <RotateCcw size={18} />
                        Réinitialiser
                    </button>
                </form>
            </section>

            <div className="grid-container">
                {books.map(book => (
                    <div key={book.id} className="book-card card" onClick={() => setSelectedBook(book)}>
                        <div className="book-info">
                            <h3 className="book-title">{book.title}</h3>
                            <div className="book-meta">
                                <span className="meta-item">
                                    <User size={14} />
                                    {book.author}
                                </span>
                                <span className="meta-item">
                                    <Hash size={14} />
                                    {book.isbn}
                                </span>
                            </div>
                        </div>

                        <div className="book-status">
                            <span className={`badge ${book.stock > 0 ? 'badge-success' : 'badge-error'}`}>
                                <Package size={12} />
                                Stock : {book.stock}
                            </span>
                        </div>

                        <div className="book-actions">
                            {user?.role !== 'ADMIN' && (
                                book.stock > 0 ? (
                                    <button
                                        className="btn btn-primary action-btn"
                                        onClick={() => handleBorrow(book.id)}
                                    >
                                        <ShoppingCart size={18} />
                                        Emprunter
                                    </button>
                                ) : (
                                    <button className="btn btn-secondary action-btn" disabled>
                                        Indisponible
                                    </button>
                                )
                            )}

                            {user?.role === 'ADMIN' && (
                                <div className="admin-actions-full">
                                    <button
                                        className="btn btn-secondary admin-edit-btn"
                                        onClick={() => navigate(`/books/edit/${book.id}`)}
                                    >
                                        <Pencil size={18} />
                                        Modifier
                                    </button>
                                    <button
                                        className="btn btn-danger admin-delete-btn"
                                        disabled={isDeleting}
                                        onClick={() => openDeleteModal(book.id, book.title)}
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {books.length === 0 && (
                <div className="empty-state">
                    <BookOpen size={48} className="text-muted" />
                    <p className="text-muted">Aucun livre ne correspond à votre recherche.</p>
                </div>
            )}

            <style>{`
                .books-page {
                    display: flex;
                    flex-direction: column;
                    gap: 2rem;
                }
                .page-header {
                    margin-bottom: 0.5rem;
                }
                .search-form {
                    display: flex;
                    gap: 1rem;
                    align-items: center;
                }
                .search-input-wrapper {
                    position: relative;
                    flex: 1;
                }
                .search-icon {
                    position: absolute;
                    left: 1rem;
                    top: 50%;
                    transform: translateY(-50%);
                    color: var(--text-muted);
                }
                .search-input {
                    padding-left: 3rem;
                }
                .book-card {
                    display: flex;
                    flex-direction: column;
                    gap: 1.25rem;
                    justify-content: space-between;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }
                .book-card:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
                }
                .book-title {
                    margin: 0 0 0.5rem;
                    font-size: 1.125rem;
                    font-weight: 700;
                    color: var(--primary);
                }
                .book-meta {
                    display: flex;
                    flex-direction: column;
                    gap: 0.375rem;
                }
                .meta-item {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    font-size: 0.875rem;
                    color: var(--text-muted);
                }
                .book-status .badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.375rem;
                }
                .book-actions {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-top: auto;
                    padding-top: 1rem;
                    border-top: 1px solid var(--border);
                }
                .admin-actions-full {
                    display: flex;
                    gap: 0.5rem;
                    width: 100%;
                }
                .admin-edit-btn {
                    flex: 1;
                    justify-content: center;
                }
                .admin-delete-btn {
                    width: 48px;
                    justify-content: center;
                }
                .action-btn {
                    flex: 1;
                    margin-right: 1rem;
                }
                .empty-state {
                    text-align: center;
                    padding: 4rem 2rem;
                    background: white;
                    border-radius: 12px;
                    border: 2px dashed var(--border);
                }
                .detail-modal-overlay {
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
                    animation: fadeIn 0.3s ease;
                }
                @keyframes fadeIn {
                    from {
                        opacity: 0;
                    }
                    to {
                        opacity: 1;
                    }
                }
                .detail-modal-content {
                    background: white;
                    border-radius: 12px;
                    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
                    max-width: 600px;
                    width: 90%;
                    max-height: 85vh;
                    overflow-y: auto;
                    position: relative;
                    animation: slideUp 0.3s ease;
                }
                @keyframes slideUp {
                    from {
                        transform: translateY(30px);
                        opacity: 0;
                    }
                    to {
                        transform: translateY(0);
                        opacity: 1;
                    }
                }
                .detail-modal-close {
                    position: absolute;
                    top: 1rem;
                    right: 1rem;
                    background: none;
                    border: none;
                    font-size: 2rem;
                    cursor: pointer;
                    color: var(--text-muted);
                    width: 40px;
                    height: 40px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 6px;
                    transition: all 0.2s ease;
                    z-index: 10;
                }
                .detail-modal-close:hover {
                    background: var(--bg-secondary);
                    color: var(--text);
                }
                .detail-modal-header {
                    padding: 2rem 2rem 1rem;
                    border-bottom: 1px solid var(--border);
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    gap: 1rem;
                }
                .detail-modal-title {
                    margin: 0;
                    font-size: 1.5rem;
                    font-weight: 700;
                    color: var(--primary);
                    flex: 1;
                }
                .detail-modal-body {
                    padding: 2rem;
                    display: flex;
                    flex-direction: column;
                    gap: 1.5rem;
                }
                .detail-info {
                    display: flex;
                    flex-direction: column;
                    gap: 0.75rem;
                }
                .detail-info p {
                    margin: 0;
                    font-size: 0.95rem;
                    color: var(--text);
                }
                .detail-info strong {
                    color: var(--primary);
                    font-weight: 600;
                }
                .detail-description {
                    display: flex;
                    flex-direction: column;
                    gap: 0.75rem;
                }
                .detail-description p {
                    margin: 0;
                }
                .detail-description strong {
                    color: var(--primary);
                    font-weight: 600;
                }
                .description-text {
                    color: var(--text-muted);
                    line-height: 1.6;
                    font-size: 0.95rem;
                }
                .detail-modal-footer {
                    padding: 1.5rem 2rem;
                    border-top: 1px solid var(--border);
                    display: flex;
                    gap: 1rem;
                    justify-content: flex-end;
                }
                .detail-modal-footer .btn {
                    min-width: 140px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.5rem;
                }
                .borrowing-info-box {
                    background: #f0f9ff;
                    border-left: 4px solid #0284c7;
                    padding: 1rem;
                    border-radius: 6px;
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                }
                .info-item {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    color: #0284c7;
                }
                .info-label {
                    margin: 0;
                    font-size: 0.875rem;
                    font-weight: 600;
                    color: #0284c7;
                }
                .info-value {
                    margin: 0;
                    font-size: 1.125rem;
                    font-weight: 700;
                    color: #0284c7;
                }
                .borrowing-note {
                    margin: 0;
                    font-size: 0.85rem;
                    color: #0369a1;
                    line-height: 1.5;
                }
                @media (max-width: 640px) {
                    .search-form {
                        flex-direction: column;
                        align-items: stretch;
                    }
                    .detail-modal-header {
                        flex-direction: column;
                    }
                    .detail-modal-footer {
                        flex-direction: column;
                    }
                    .detail-modal-footer .btn {
                        width: 100%;
                    }
                }
            `}</style>
        </div>
    );
};

export default Books;
