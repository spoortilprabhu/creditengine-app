package uk.creditengine.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import uk.creditengine.model.Customer;

import java.util.List;
import java.util.Optional;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, String> {

    Optional<Customer> findByCrn(String crn);

    List<Customer> findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCase(String fn, String ln);

    List<Customer> findByPostcodeStartingWithIgnoreCase(String prefix);

    List<Customer> findAllByOrderByCreatedAtDesc();

    // ── Platform queries ───────────────────────────────────────────────────

    @Query("SELECT COUNT(c) FROM Customer c WHERE c.creditScore >= :min AND c.creditScore <= :max")
    long countByScoreRange(@Param("min") int min, @Param("max") int max);

    @Query("SELECT COUNT(c) FROM Customer c WHERE c.employmentStatus = :status")
    long countByEmploymentStatus(@Param("status") String status);

    @Query("SELECT AVG(c.creditScore) FROM Customer c WHERE c.creditScore IS NOT NULL")
    Double averageCreditScore();

    long count();

    /** Returns the highest numeric suffix from existing CRNs, or 0 if none exist */
    @Query("SELECT COALESCE(MAX(CAST(SUBSTRING(c.crn, 8) AS int)), 0) FROM Customer c WHERE c.crn LIKE 'CRN-UK-%'")
    long maxCrnSequence();
}
