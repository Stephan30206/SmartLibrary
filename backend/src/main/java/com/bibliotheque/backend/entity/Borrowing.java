package com.bibliotheque.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "borrowings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Borrowing {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 🔥 On ignore user pour éviter la boucle infinie
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "book_id", nullable = false)
    private Book book;

    @Column(name = "borrowed_at", nullable = false)
    private LocalDateTime borrowedAt;

    @Column(name = "returned_at")
    private LocalDateTime returnedAt;

    @Column(name = "due_at")
    private LocalDateTime dueAt;

    @PrePersist
    protected void onCreate() {
        if (borrowedAt == null) borrowedAt = LocalDateTime.now();
    }

    public boolean isOverdue() {
        return returnedAt == null && dueAt != null && LocalDateTime.now().isAfter(dueAt);
    }

    public long getDaysUntilDue() {
        if (returnedAt != null || dueAt == null) return 0;
        return java.time.temporal.ChronoUnit.DAYS.between(LocalDateTime.now(), dueAt);
    }
}
