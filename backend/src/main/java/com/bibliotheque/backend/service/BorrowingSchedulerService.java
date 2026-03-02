package com.bibliotheque.backend.service;

import com.bibliotheque.backend.entity.Borrowing;
import com.bibliotheque.backend.entity.Notification;
import com.bibliotheque.backend.repository.BorrowingRepository;
import com.bibliotheque.backend.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BorrowingSchedulerService {

    private final BorrowingRepository borrowingRepository;
    private final NotificationRepository notificationRepository;

    @Scheduled(cron = "0 0 9 * * * ")
    @Transactional
    public void checkAndNotifyOverdueBorrowings() {
        List<Borrowing> activeBorrowings = borrowingRepository.findByReturnedAtIsNull();

        LocalDateTime now = LocalDateTime.now();

        for (Borrowing borrowing : activeBorrowings) {
            // Vérifier si l'emprunt est en retard (dueAt < now)
            if (borrowing.getDueAt() != null && now.isAfter(borrowing.getDueAt())) {
                // Vérifier s'il n'existe pas déjà une notification de retard pour cet emprunt
                boolean notificationExists = notificationRepository
                        .findByUserIdOrderByCreatedAtDesc(borrowing.getUser().getId()).stream()
                        .anyMatch(notif ->
                                "OVERDUE".equals(notif.getType()) &&
                                notif.getBorrowing() != null &&
                                notif.getBorrowing().getId().equals(borrowing.getId())
                        );

                if (!notificationExists) {
                    // Créer une notification de retard
                    Notification notification = new Notification();
                    notification.setUser(borrowing.getUser());
                    notification.setTitle("Livre en retard");
                    notification.setMessage("Le livre \"" + borrowing.getBook().getTitle() +
                            "\" devait être retourné le " +
                            borrowing.getDueAt().toLocalDate() +
                            ". Veuillez le retourner au plus tôt.");
                    notification.setType("OVERDUE");
                    notification.setBorrowing(borrowing);
                    notification.setIsRead(false);
                    notification.setCreatedAt(now);
                    notificationRepository.save(notification);
                }
            }
            // Optionnel : envoyer une notification de rappel 2 jours avant l'échéance
            else if (borrowing.getDueAt() != null) {
                LocalDateTime reminderDate = borrowing.getDueAt().minusDays(2);
                if (now.isAfter(reminderDate) && now.isBefore(borrowing.getDueAt())) {
                    boolean reminderExists = notificationRepository
                            .findByUserIdOrderByCreatedAtDesc(borrowing.getUser().getId()).stream()
                            .anyMatch(notif ->
                                    "REMINDER".equals(notif.getType()) &&
                                    notif.getBorrowing() != null &&
                                    notif.getBorrowing().getId().equals(borrowing.getId())
                            );

                    if (!reminderExists) {
                        Notification reminder = new Notification();
                        reminder.setUser(borrowing.getUser());
                        reminder.setTitle("Rappel de retour");
                        reminder.setMessage("Le livre \"" + borrowing.getBook().getTitle() +
                                "\" doit être retourné le " + borrowing.getDueAt().toLocalDate() + ".");
                        reminder.setType("REMINDER");
                        reminder.setBorrowing(borrowing);
                        reminder.setIsRead(false);
                        reminder.setCreatedAt(now);
                        notificationRepository.save(reminder);
                    }
                }
            }
        }
    }
}
