package com.uchk.university.repositories;

import com.uchk.university.entities.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface BudgetRepository extends JpaRepository<Budget, Long> {
    List<Budget> findByAnnee(Integer annee);
    Optional<Budget> findByAnneeAndType(Integer annee, Budget.TypeBudget type);
}
