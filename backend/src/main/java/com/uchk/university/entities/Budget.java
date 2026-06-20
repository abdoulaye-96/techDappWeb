package com.uchk.university.entities;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "budgets")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Budget {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Integer annee;

    @Enumerated(EnumType.STRING)
    private TypeBudget type;

    @Column(name = "montant_total")
    private BigDecimal montantTotal;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "fichier_url")
    private String fichierUrl;

    @Builder.Default
    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @OneToMany(mappedBy = "budget", cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<LigneBudget> lignes;

    public enum TypeBudget { PROJET, REALISE }
}
