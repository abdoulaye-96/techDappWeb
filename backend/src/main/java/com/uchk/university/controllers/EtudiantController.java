package com.uchk.university.controllers;

import com.uchk.university.dto.EtudiantRequest;
import com.uchk.university.entities.*;
import com.uchk.university.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/etudiants")
@RequiredArgsConstructor
public class EtudiantController {

    private final EtudiantRepository etudiantRepo;
    private final DiplomeRepository diplomeRepo;
    private final StageRepository stageRepo;
    private final UserRepository userRepo;
    private final FormationRepository formationRepo;
    private final PasswordEncoder passwordEncoder;

    @GetMapping
    public List<Etudiant> getAll(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String promo) {
        if (q != null && !q.isBlank()) return etudiantRepo.search(q);
        if (promo != null) return etudiantRepo.findByPromo(promo);
        return etudiantRepo.findAll();
    }

    @GetMapping("/{ine}")
    public ResponseEntity<Etudiant> getById(@PathVariable String ine) {
        return etudiantRepo.findById(ine)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRATIF')")
    public ResponseEntity<?> create(@RequestBody EtudiantRequest req) {
        if (etudiantRepo.existsById(req.getIne())) {
            return ResponseEntity.badRequest().body(Map.of("message", "INE déjà utilisé"));
        }

        // Création du compte utilisateur si email fourni
        User user = null;
        if (req.getEmail() != null && !req.getEmail().isBlank()) {
            if (userRepo.existsByEmail(req.getEmail())) {
                return ResponseEntity.badRequest().body(Map.of("message", "Email déjà utilisé"));
            }
            String pwd = (req.getPassword() != null && !req.getPassword().isBlank())
                    ? req.getPassword() : "changeme123";
            user = userRepo.save(User.builder()
                    .email(req.getEmail())
                    .password(passwordEncoder.encode(pwd))
                    .role(User.Role.ETUDIANT)
                    .build());
        }

        Formation formation = null;
        if (req.getFormation() != null && req.getFormation().getId() != null) {
            formation = formationRepo.findById(req.getFormation().getId()).orElse(null);
        }

        Etudiant e = Etudiant.builder()
                .ine(req.getIne())
                .nom(req.getNom())
                .prenom(req.getPrenom())
                .dateNaissance(req.getDateNaissance())
                .formation(formation)
                .promo(req.getPromo())
                .anneeDebut(req.getAnneeDebut())
                .anneeSortie(req.getAnneeSortie())
                .user(user)
                .build();

        return ResponseEntity.ok(etudiantRepo.save(e));
    }

    @PutMapping("/{ine}")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRATIF')")
    public ResponseEntity<Etudiant> update(@PathVariable String ine, @RequestBody Etudiant etudiant) {
        if (!etudiantRepo.existsById(ine)) return ResponseEntity.notFound().build();
        etudiant.setIne(ine);
        return ResponseEntity.ok(etudiantRepo.save(etudiant));
    }

    @DeleteMapping("/{ine}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable String ine) {
        if (!etudiantRepo.existsById(ine)) return ResponseEntity.notFound().build();
        etudiantRepo.deleteById(ine);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    public ResponseEntity<Etudiant> getMe(@AuthenticationPrincipal UserDetails userDetails) {
        return userRepo.findByEmail(userDetails.getUsername())
                .flatMap(u -> etudiantRepo.findByUserId(u.getId()))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/stats")
    public Map<String, Object> getStats() {
        return Map.of("total", etudiantRepo.count());
    }

    // ── Diplômes ──

    @GetMapping("/{ine}/diplomes")
    public List<Diplome> getDiplomes(@PathVariable String ine) {
        return diplomeRepo.findByEtudiantIne(ine);
    }

    @PostMapping("/{ine}/diplomes")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRATIF')")
    public ResponseEntity<Diplome> addDiplome(@PathVariable String ine, @RequestBody Diplome diplome) {
        diplome.setEtudiantIne(ine);
        return ResponseEntity.ok(diplomeRepo.save(diplome));
    }

    // ── Stages ──

    @GetMapping("/{ine}/stages")
    public List<Stage> getStages(@PathVariable String ine) {
        return stageRepo.findByEtudiantIne(ine);
    }

    @PostMapping("/{ine}/stages")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRATIF','APPUI_INSERTION')")
    public ResponseEntity<Stage> addStage(@PathVariable String ine, @RequestBody Stage stage) {
        stage.setEtudiantIne(ine);
        return ResponseEntity.ok(stageRepo.save(stage));
    }
}
