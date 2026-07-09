package uk.creditengine.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import uk.creditengine.model.LoanApplication;

import java.util.List;

@Repository
public interface LoanApplicationRepository extends JpaRepository<LoanApplication, Long> {

    List<LoanApplication> findByCrnOrderByAppliedAtDesc(String crn);

    List<LoanApplication> findByLoanTypeOrderByAppliedAtDesc(String loanType);

    long countByLoanType(String loanType);

    long countByDecision(LoanApplication.Decision decision);

    @Query("SELECT l.loanType, COUNT(l) FROM LoanApplication l GROUP BY l.loanType ORDER BY COUNT(l) DESC")
    List<Object[]> countGroupByLoanType();

    @Query("SELECT l.decision, COUNT(l) FROM LoanApplication l GROUP BY l.decision")
    List<Object[]> countGroupByDecision();

    @Query("SELECT AVG(l.loanAmount) FROM LoanApplication l WHERE l.loanType = :type AND l.decision = 'APPROVED'")
    Double avgApprovedLoanAmount(@Param("type") String type);

    @Query("SELECT l FROM LoanApplication l WHERE l.status = 'PENDING' OR l.status = 'PROCESSING'")
    List<LoanApplication> findPending();
}
