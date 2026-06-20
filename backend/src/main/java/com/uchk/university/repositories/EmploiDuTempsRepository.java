package com.uchk.university.repositories;

import com.uchk.university.entities.EmploiDuTemps;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface EmploiDuTempsRepository extends JpaRepository<EmploiDuTemps, Long> {
    List<EmploiDuTemps> findByFormationId(Long formationId);
    List<EmploiDuTemps> findByFormateurId(Long formateurId);

    @Query("SELECT e FROM EmploiDuTemps e WHERE e.dateDebut BETWEEN :debut AND :fin")
    List<EmploiDuTemps> findByPeriode(@Param("debut") LocalDateTime debut, @Param("fin") LocalDateTime fin);
}
