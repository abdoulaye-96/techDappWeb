package com.uchk.university.repositories;

import com.uchk.university.entities.Partenaire;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PartenaireRepository extends JpaRepository<Partenaire, Long> {
    List<Partenaire> findByDomaine(String domaine);
}
