package com.uchk.university.controllers;

import com.uchk.university.dto.FormateurRequest;
import com.uchk.university.entities.*;
import com.uchk.university.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/formations")
@RequiredArgsConstructor
public class FormationController {

    private final FormationRepository formationRepo;
    private final EmploiDuTempsRepository emploiRepo;
    private final EtudiantRepository etudiantRepo;
    private final FormateurRepository formateurRepo;
    private final UserRepository userRepo;
    private final PasswordEncoder passwordEncoder;

    @GetMapping
    public List<Formation> getAll(@RequestParam(required = false) String type,
                                   @RequestParam(required = false) String niveau) {
        if (type != null) return formationRepo.findByType(type);
        if (niveau != null) return formationRepo.findByNiveau(niveau);
        return formationRepo.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Formation> getById(@PathVariable Long id) {
        return formationRepo.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRATIF')")
    public ResponseEntity<Formation> create(@RequestBody Formation formation) {
        return ResponseEntity.ok(formationRepo.save(formation));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRATIF')")
    public ResponseEntity<Formation> update(@PathVariable Long id, @RequestBody Formation formation) {
        if (!formationRepo.existsById(id)) return ResponseEntity.notFound().build();
        formation.setId(id);
        return ResponseEntity.ok(formationRepo.save(formation));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        formationRepo.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // Emplois du temps d'une formation
    @GetMapping("/{id}/emplois-du-temps")
    public List<EmploiDuTemps> getEmplois(@PathVariable Long id) {
        return emploiRepo.findByFormationId(id);
    }

    @PostMapping("/{id}/emplois-du-temps")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRATIF','ENSEIGNANT')")
    public ResponseEntity<EmploiDuTemps> addEmploi(@PathVariable Long id,
                                                     @RequestBody EmploiDuTemps emploi) {
        Formation f = formationRepo.findById(id).orElseThrow();
        emploi.setFormation(f);
        return ResponseEntity.ok(emploiRepo.save(emploi));
    }

    // Étudiants d'une formation
    @GetMapping("/{id}/etudiants")
    public List<Etudiant> getEtudiants(@PathVariable Long id) {
        return etudiantRepo.findByFormationId(id);
    }

    // Formateurs
    @GetMapping("/formateurs")
    public List<Formateur> getFormateurs(@RequestParam(required = false) String type) {
        if (type != null) return formateurRepo.findByType(Formateur.TypeFormateur.valueOf(type));
        return formateurRepo.findAll();
    }

    @PostMapping("/formateurs")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRATIF')")
    public ResponseEntity<?> createFormateur(@RequestBody FormateurRequest req) {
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
                    .role(User.Role.ENSEIGNANT)
                    .build());
        }
        Formateur f = Formateur.builder()
                .nom(req.getNom())
                .prenom(req.getPrenom())
                .type(req.getType() != null
                        ? Formateur.TypeFormateur.valueOf(req.getType())
                        : Formateur.TypeFormateur.ENSEIGNANT)
                .specialite(req.getSpecialite())
                .email(req.getEmail())
                .telephone(req.getTelephone())
                .user(user)
                .build();
        return ResponseEntity.ok(formateurRepo.save(f));
    }

    @PutMapping("/formateurs/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRATIF')")
    public ResponseEntity<Formateur> updateFormateur(@PathVariable Long id, @RequestBody Formateur formateur) {
        if (!formateurRepo.existsById(id)) return ResponseEntity.notFound().build();
        formateur.setId(id);
        return ResponseEntity.ok(formateurRepo.save(formateur));
    }

    @DeleteMapping("/formateurs/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteFormateur(@PathVariable Long id) {
        formateurRepo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
