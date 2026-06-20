package com.uchk.university.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "diplomes")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Diplome {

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

    @Column(nullable = false)
    private String intitule;

    private String etablissement;
    private Integer annee;
    private String type;
}
