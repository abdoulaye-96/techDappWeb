package com.uchk.university.repositories;

import com.uchk.university.entities.Diplome;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DiplomeRepository extends JpaRepository<Diplome, Long> {
    List<Diplome> findByEtudiantIne(String ine);
}
