package com.uchk.university.controllers;

import com.uchk.university.entities.*;
import com.uchk.university.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/communication")
@RequiredArgsConstructor
public class CommunicationController {

    private final CompteRenduRepository compteRenduRepo;
    private final NotificationRepository notifRepo;

    // ---------- Comptes rendus ----------

    @GetMapping("/comptes-rendus")
    public List<CompteRendu> getAll(@RequestParam(required = false) String type,
                                     @AuthenticationPrincipal User user) {
        if (type != null) {
            return compteRenduRepo.findByTypeOrderByDateSeanceDesc(
                    CompteRendu.TypeReunion.valueOf(type));
        }
        // Filtrer par rôle utilisateur si non admin
        if (user.getRole() != User.Role.ADMIN) {
            return compteRenduRepo.findByRoleAcces("ROLE_" + user.getRole().name());
        }
        return compteRenduRepo.findAllByOrderByDateSeanceDesc();
    }

    @GetMapping("/comptes-rendus/{id}")
    public ResponseEntity<CompteRendu> getById(@PathVariable Long id) {
        return compteRenduRepo.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/comptes-rendus")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRATIF')")
    public ResponseEntity<CompteRendu> create(@RequestBody CompteRendu cr,
                                               @AuthenticationPrincipal User user) {
        cr.setAuteur(user);
        CompteRendu saved = compteRenduRepo.save(cr);
        // Créer des notifications pour tous les utilisateurs des rôles concernés
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/comptes-rendus/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRATIF')")
    public ResponseEntity<CompteRendu> update(@PathVariable Long id, @RequestBody CompteRendu cr) {
        if (!compteRenduRepo.existsById(id)) return ResponseEntity.notFound().build();
        cr.setId(id);
        return ResponseEntity.ok(compteRenduRepo.save(cr));
    }

    @DeleteMapping("/comptes-rendus/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        compteRenduRepo.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // ---------- Notifications ----------

    @GetMapping("/notifications")
    public List<Notification> getNotifications(@AuthenticationPrincipal User user) {
        return notifRepo.findByUserIdOrderByCreatedAtDesc(user.getId());
    }

    @GetMapping("/notifications/unread-count")
    public long getUnreadCount(@AuthenticationPrincipal User user) {
        return notifRepo.countByUserIdAndLu(user.getId(), false);
    }

    @PatchMapping("/notifications/{id}/lu")
    public ResponseEntity<Notification> markAsRead(@PathVariable Long id) {
        return notifRepo.findById(id).map(n -> {
            n.setLu(true);
            return ResponseEntity.ok(notifRepo.save(n));
        }).orElse(ResponseEntity.notFound().build());
    }
}
