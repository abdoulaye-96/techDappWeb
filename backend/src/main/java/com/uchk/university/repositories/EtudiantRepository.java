package com.uchk.university.repositories;

import com.uchk.university.entities.Etudiant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface EtudiantRepository extends JpaRepository<Etudiant, String> {
    List<Etudiant> findByFormationId(Long formationId);
    List<Etudiant> findByPromo(String promo);
    Optional<Etudiant> findByUserId(Long userId);

    @Query("SELECT e FROM Etudiant e WHERE LOWER(e.nom) LIKE LOWER(CONCAT('%',:q,'%')) OR LOWER(e.prenom) LIKE LOWER(CONCAT('%',:q,'%')) OR e.ine LIKE CONCAT('%',:q,'%')")
    List<Etudiant> search(@Param("q") String query);
}
