package com.uchk.university.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "comptes_rendus")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CompteRendu {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    private TypeReunion type;

    @Column(nullable = false)
    private String titre;

    @Column(name = "date_seance", nullable = false)
    private LocalDate dateSeance;

    private String lieu;

    @Column(columnDefinition = "TEXT")
    private String contenu;

    @Column(name = "fichier_url")
    private String fichierUrl;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "auteur_id")
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @JsonIgnore
    private User auteur;

    @Builder.Default
    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "comptes_rendus_roles", joinColumns = @JoinColumn(name = "compte_rendu_id"))
    @Column(name = "role")
    private List<String> rolesAcces;

    public enum TypeReunion {
        REUNION, RENCONTRE, SEMINAIRE, WEBINAIRE,
        CONSEIL_UNIVERSITE, CONSEIL_FORMATION, TUTORAT, EVALUATION
    }
}
