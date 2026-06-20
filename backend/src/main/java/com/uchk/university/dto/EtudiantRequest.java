package com.uchk.university.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class EtudiantRequest {
    private String ine;
    private String nom;
    private String prenom;
    private LocalDate dateNaissance;
    private FormationRef formation;
    private String promo;
    private Integer anneeDebut;
    private Integer anneeSortie;
    /** Identifiants du compte étudiant (renseignés uniquement à la création). */
    private String email;
    private String password;

    @Data
    public static class FormationRef {
        private Long id;
    }
}
