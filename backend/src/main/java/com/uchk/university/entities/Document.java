package com.uchk.university.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "documents")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Document {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    private TypeDocument type;

    @Column(nullable = false)
    private String titre;

    private String numero;

    @Column(name = "date_doc")
    private LocalDate dateDoc;

    private String expediteur;
    private String destinataire;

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

    public enum TypeDocument {
        COURRIER_ARRIVE, COURRIER_DEPART,
        NOTE_SERVICE_INTERNE, NOTE_SERVICE_EXTERNE,
        NOTE_ADMINISTRATIVE, CIRCULAIRE
    }
}
