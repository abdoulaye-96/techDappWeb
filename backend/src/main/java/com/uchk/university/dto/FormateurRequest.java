package com.uchk.university.dto;

import lombok.Data;

@Data
public class FormateurRequest {
    private String nom;
    private String prenom;
    private String type;
    private String specialite;
    private String telephone;
    /** Email utilisé aussi comme identifiant de connexion (rôle ENSEIGNANT). */
    private String email;
    private String password;
}
