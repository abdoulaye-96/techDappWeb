package com.uchk.university.controllers;

import com.uchk.university.entities.*;
import com.uchk.university.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/insertion")
@RequiredArgsConstructor
public class InsertionController {

    private final InsertionRepository insertionRepo;
    private final StageRepository stageRepo;
    private final PartenaireRepository partenaireRepo;
    private final EtudiantRepository etudiantRepo;

    // ---------- Insertions ----------

    @GetMapping
    public List<Insertion> getAll(@RequestParam(required = false) String type) {
        if (type != null) return insertionRepo.findByType(Insertion.TypeInsertion.valueOf(type));
        return insertionRepo.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Insertion> getById(@PathVariable Long id) {
        return insertionRepo.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','APPUI_INSERTION')")
    public ResponseEntity<Insertion> create(@RequestBody Insertion insertion) {
        return ResponseEntity.ok(insertionRepo.save(insertion));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','APPUI_INSERTION')")
    public ResponseEntity<Insertion> update(@PathVariable Long id, @RequestBody Insertion insertion) {
        if (!insertionRepo.existsById(id)) return ResponseEntity.notFound().build();
        insertion.setId(id);
        return ResponseEntity.ok(insertionRepo.save(insertion));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','APPUI_INSERTION')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        insertionRepo.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // ---------- Stages ----------

    @GetMapping("/stages")
    public List<Stage> getStages() {
        return stageRepo.findAll();
    }

    @GetMapping("/stages/{id}")
    public ResponseEntity<Stage> getStage(@PathVariable Long id) {
        return stageRepo.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/stages")
    @PreAuthorize("hasAnyRole('ADMIN','APPUI_INSERTION')")
    public ResponseEntity<Stage> createStage(@RequestBody Stage stage) {
        return ResponseEntity.ok(stageRepo.save(stage));
    }

    // ---------- Partenaires ----------

    @GetMapping("/partenaires")
    public List<Partenaire> getPartenaires() {
        return partenaireRepo.findAll();
    }

    @GetMapping("/partenaires/{id}")
    public ResponseEntity<Partenaire> getPartenaire(@PathVariable Long id) {
        return partenaireRepo.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/partenaires")
    @PreAuthorize("hasAnyRole('ADMIN','APPUI_INSERTION')")
    public ResponseEntity<Partenaire> createPartenaire(@RequestBody Partenaire partenaire) {
        return ResponseEntity.ok(partenaireRepo.save(partenaire));
    }

    @PutMapping("/partenaires/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','APPUI_INSERTION')")
    public ResponseEntity<Partenaire> updatePartenaire(@PathVariable Long id, @RequestBody Partenaire partenaire) {
        if (!partenaireRepo.existsById(id)) return ResponseEntity.notFound().build();
        partenaire.setId(id);
        return ResponseEntity.ok(partenaireRepo.save(partenaire));
    }

    @DeleteMapping("/partenaires/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deletePartenaire(@PathVariable Long id) {
        partenaireRepo.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // ---------- Statistiques ----------

    @GetMapping("/stats")
    public Map<String, Object> getStats() {
        long autoEmploi  = insertionRepo.countByType(Insertion.TypeInsertion.AUTO_EMPLOI);
        long emploiSalarie = insertionRepo.countByType(Insertion.TypeInsertion.EMPLOI_SALARIE);
        long totalEtudiants = etudiantRepo.count();
        long totalStages    = stageRepo.count();
        long totalPartenaires = partenaireRepo.count();

        return Map.of(
            "autoEmploi",      autoEmploi,
            "emploiSalarie",   emploiSalarie,
            "totalInsertions", autoEmploi + emploiSalarie,
            "totalEtudiants",  totalEtudiants,
            "totalStages",     totalStages,
            "totalPartenaires",totalPartenaires
        );
    }
}
