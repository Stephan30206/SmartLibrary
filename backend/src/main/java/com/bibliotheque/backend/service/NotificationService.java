package com.bibliotheque.backend.service;

import com.bibliotheque.backend.entity.Notification;
import com.bibliotheque.backend.entity.User;
import com.bibliotheque.backend.entity.Borrowing;
import com.bibliotheque.backend.repository.NotificationRepository;
import com.bibliotheque.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public Notification createReturnNotification(User user, Borrowing borrowing) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setTitle("Demande de retour de livre");
        notification.setMessage("Veuillez retourner le livre \"" + borrowing.getBook().getTitle() + "\" à la bibliothèque au plus tôt.");
        notification.setType("RETURN_REQUEST");
        notification.setBorrowing(borrowing);
        notification.setIsRead(false);
        notification.setCreatedAt(LocalDateTime.now());
        return notificationRepository.save(notification);
    }

    public List<Notification> getUserNotifications(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<Notification> getUnreadNotifications(Long userId) {
        return notificationRepository.findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId);
    }

    public Notification markAsRead(Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification non trouvée"));
        notification.setIsRead(true);
        return notificationRepository.save(notification);
    }

    public void deleteNotification(Long notificationId) {
        notificationRepository.deleteById(notificationId);
    }
}
