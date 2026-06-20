package com.uchk.university.repositories;

import com.uchk.university.entities.Stage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StageRepository extends JpaRepository<Stage, Long> {
    List<Stage> findByEtudiantIne(String ine);
}
