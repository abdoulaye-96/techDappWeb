package com.uchk.university.repositories;

import com.uchk.university.entities.Formation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FormationRepository extends JpaRepository<Formation, Long> {
    List<Formation> findByType(String type);
    List<Formation> findByNiveau(String niveau);
}
