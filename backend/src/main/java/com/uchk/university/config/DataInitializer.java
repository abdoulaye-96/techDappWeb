package com.uchk.university.config;

import com.uchk.university.entities.Etudiant;
import com.uchk.university.entities.Formation;
import com.uchk.university.entities.User;
import com.uchk.university.repositories.EtudiantRepository;
import com.uchk.university.repositories.FormationRepository;
import com.uchk.university.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.Optional;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepo;
    private final FormationRepository formationRepo;
    private final EtudiantRepository etudiantRepo;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        String defaultPassword = passwordEncoder.encode("admin123");

        upsertUser("admin@uchk.edu.sn",          defaultPassword, User.Role.ADMIN);
        upsertUser("rh@uchk.edu.sn",             defaultPassword, User.Role.ADMINISTRATIF);
        upsertUser("insertion@uchk.edu.sn",      defaultPassword, User.Role.APPUI_INSERTION);

        User etudiantUser = upsertUser("abdoulaye.sene@uchk.edu.sn", defaultPassword, User.Role.ETUDIANT);

        // Formations
        Formation formation = upsertFormation("Master Ingénierie Logicielle",   "Master",  "M2", "Formation master en ingénierie logicielle - Promotion P8", LocalDate.of(2025, 10, 1), LocalDate.of(2026, 7, 31));
        upsertFormation("Licence Informatique",                                  "Licence", "L3", "Licence fondamentale en informatique et systèmes d'information", LocalDate.of(2025, 10, 1), LocalDate.of(2026, 7, 31));
        upsertFormation("Master Réseaux et Télécommunications",                  "Master",  "M2", "Conception et administration de réseaux, sécurité, VoIP", LocalDate.of(2025, 10, 1), LocalDate.of(2026, 7, 31));
        upsertFormation("Master Management des Systèmes d'Information",          "Master",  "M2", "Pilotage des projets SI, ERP, gouvernance informatique", LocalDate.of(2025, 10, 1), LocalDate.of(2026, 7, 31));
        upsertFormation("Licence Administration et Gestion des Entreprises",     "Licence", "L3", "Gestion, comptabilité et management d'entreprise", LocalDate.of(2025, 10, 1), LocalDate.of(2026, 7, 31));
        upsertFormation("Master Finance et Comptabilité",                        "Master",  "M2", "Finance d'entreprise, audit, contrôle de gestion", LocalDate.of(2025, 10, 1), LocalDate.of(2026, 7, 31));
        upsertFormation("Licence Sciences Juridiques et Politiques",             "Licence", "L3", "Droit public, droit privé, institutions politiques", LocalDate.of(2025, 10, 1), LocalDate.of(2026, 7, 31));
        upsertFormation("Master Droit des Affaires et du Numérique",             "Master",  "M2", "Droit commercial, propriété intellectuelle, cyberdroit", LocalDate.of(2025, 10, 1), LocalDate.of(2026, 7, 31));
        upsertFormation("Licence Sciences Économiques et Gestion",               "Licence", "L3", "Économie générale, microéconomie, macroéconomie", LocalDate.of(2025, 10, 1), LocalDate.of(2026, 7, 31));
        upsertFormation("Licence Lettres et Sciences Humaines",                  "Licence", "L3", "Linguistique, littérature, langues étrangères", LocalDate.of(2025, 10, 1), LocalDate.of(2026, 7, 31));

        // Étudiant Abdoulaye Sène
        if (!etudiantRepo.existsById("N03831320201")) {
            Etudiant e = Etudiant.builder()
                    .ine("N03831320201")
                    .user(etudiantUser)
                    .nom("SÈNE")
                    .prenom("Abdoulaye")
                    .formation(formation)
                    .promo("P8")
                    .anneeDebut(2025)
                    .anneeSortie(2026)
                    .build();
            etudiantRepo.save(e);
            log.info("Étudiant N03831320201 créé");
        }

        log.info("Initialisation des données OK — mot de passe par défaut: admin123");
    }

    private Formation upsertFormation(String nom, String type, String niveau, String description,
                                       LocalDate dateDebut, LocalDate dateFin) {
        return formationRepo.findAll().stream()
                .filter(f -> f.getNom().equals(nom))
                .findFirst()
                .orElseGet(() -> {
                    Formation f = Formation.builder()
                            .nom(nom).type(type).niveau(niveau)
                            .description(description)
                            .dateDebut(dateDebut).dateFin(dateFin)
                            .build();
                    return formationRepo.save(f);
                });
    }

    private User upsertUser(String email, String encodedPassword, User.Role role) {
        Optional<User> existing = userRepo.findByEmail(email);
        if (existing.isPresent()) {
            User u = existing.get();
            u.setPassword(encodedPassword);
            return userRepo.save(u);
        }
        User u = User.builder()
                .email(email)
                .password(encodedPassword)
                .role(role)
                .build();
        return userRepo.save(u);
    }
}
