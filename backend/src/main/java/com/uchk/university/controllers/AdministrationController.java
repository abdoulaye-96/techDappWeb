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
@RequestMapping("/administration")
@RequiredArgsConstructor
public class AdministrationController {

    private final DocumentRepository documentRepo;
    private final BudgetRepository budgetRepo;

    // ---------- Documents ----------

    @GetMapping("/documents")
    public List<Document> getDocuments(@RequestParam(required = false) String type) {
        if (type != null) return documentRepo.findByTypeOrderByDateDocDesc(Document.TypeDocument.valueOf(type));
        return documentRepo.findAllByOrderByCreatedAtDesc();
    }

    @GetMapping("/documents/{id}")
    public ResponseEntity<Document> getDocument(@PathVariable Long id) {
        return documentRepo.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/documents")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRATIF')")
    public ResponseEntity<Document> createDocument(@RequestBody Document doc,
                                                    @AuthenticationPrincipal User user) {
        doc.setAuteur(user);
        return ResponseEntity.ok(documentRepo.save(doc));
    }

    @PutMapping("/documents/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRATIF')")
    public ResponseEntity<Document> updateDocument(@PathVariable Long id, @RequestBody Document doc) {
        if (!documentRepo.existsById(id)) return ResponseEntity.notFound().build();
        doc.setId(id);
        return ResponseEntity.ok(documentRepo.save(doc));
    }

    @DeleteMapping("/documents/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteDocument(@PathVariable Long id) {
        documentRepo.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // ---------- Budgets ----------

    @GetMapping("/budgets")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRATIF')")
    public List<Budget> getBudgets(@RequestParam(required = false) Integer annee) {
        if (annee != null) return budgetRepo.findByAnnee(annee);
        return budgetRepo.findAll();
    }

    @GetMapping("/budgets/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRATIF')")
    public ResponseEntity<Budget> getBudget(@PathVariable Long id) {
        return budgetRepo.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/budgets")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRATIF')")
    public ResponseEntity<Budget> createBudget(@RequestBody Budget budget) {
        return ResponseEntity.ok(budgetRepo.save(budget));
    }

    @PutMapping("/budgets/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRATIF')")
    public ResponseEntity<Budget> updateBudget(@PathVariable Long id, @RequestBody Budget budget) {
        if (!budgetRepo.existsById(id)) return ResponseEntity.notFound().build();
        budget.setId(id);
        return ResponseEntity.ok(budgetRepo.save(budget));
    }

    @DeleteMapping("/budgets/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteBudget(@PathVariable Long id) {
        budgetRepo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
