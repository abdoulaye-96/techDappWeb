package com.uchk.university.repositories;

import com.uchk.university.entities.Document;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DocumentRepository extends JpaRepository<Document, Long> {
    List<Document> findByTypeOrderByDateDocDesc(Document.TypeDocument type);
    List<Document> findAllByOrderByCreatedAtDesc();
}
