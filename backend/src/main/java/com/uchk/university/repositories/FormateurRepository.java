package com.uchk.university.repositories;

import com.uchk.university.entities.Formateur;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FormateurRepository extends JpaRepository<Formateur, Long> {
    List<Formateur> findByType(Formateur.TypeFormateur type);
}
