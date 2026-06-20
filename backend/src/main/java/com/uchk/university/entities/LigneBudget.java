package com.uchk.university.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "lignes_budget")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LigneBudget {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "budget_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @JsonIgnore
    private Budget budget;

    @Column(nullable = false)
    private String poste;

    @Builder.Default
    @Column(name = "montant_prevu")
    private BigDecimal montantPrevu = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "montant_realise")
    private BigDecimal montantRealise = BigDecimal.ZERO;

    @Column(columnDefinition = "TEXT")
    private String description;
}
