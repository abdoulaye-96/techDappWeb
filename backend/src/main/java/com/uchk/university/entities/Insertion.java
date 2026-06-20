package com.uchk.university.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "insertions")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Insertion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "etudiant_ine")
    private String etudiantIne;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "etudiant_ine", insertable = false, updatable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @JsonIgnore
    private Etudiant etudiant;

    @Enumerated(EnumType.STRING)
    private TypeInsertion type;

    private String entreprise;
    private String poste;

    @Column(name = "date_insertion")
    private LocalDate dateInsertion;

    private BigDecimal salaire;

    @Builder.Default
    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    public enum TypeInsertion { AUTO_EMPLOI, EMPLOI_SALARIE }
}
