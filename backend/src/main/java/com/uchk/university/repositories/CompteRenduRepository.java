package com.uchk.university.repositories;

import com.uchk.university.entities.CompteRendu;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CompteRenduRepository extends JpaRepository<CompteRendu, Long> {
    List<CompteRendu> findByTypeOrderByDateSeanceDesc(CompteRendu.TypeReunion type);

    @Query("SELECT c FROM CompteRendu c JOIN c.rolesAcces r WHERE r = :role ORDER BY c.dateSeance DESC")
    List<CompteRendu> findByRoleAcces(@Param("role") String role);

    List<CompteRendu> findAllByOrderByDateSeanceDesc();
}
