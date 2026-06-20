package com.uchk.university.repositories;

import com.uchk.university.entities.Insertion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface InsertionRepository extends JpaRepository<Insertion, Long> {
    List<Insertion> findByEtudiantIne(String ine);
    List<Insertion> findByType(Insertion.TypeInsertion type);

    @Query("SELECT COUNT(i) FROM Insertion i WHERE i.type = :type")
    Long countByType(Insertion.TypeInsertion type);
}
