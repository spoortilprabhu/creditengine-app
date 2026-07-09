package uk.creditengine.model;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "loan_applications")
public class LoanApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "crn", nullable = false)     private String  crn;
    @Column(name = "loan_type")                 private String  loanType;
    @Column(name = "loan_amount")               private Integer loanAmount;
    @Column(name = "existing_debt")             private Integer existingDebt;
    @Column(name = "credit_cards")              private Integer creditCards;
    @Column(name = "missed_payments")           private String  missedPayments;
    @Column(name = "debt_ratio")                private Integer debtRatio;
    @Column(name = "score_at_application")      private Integer scoreAtApplication;
    @Column(name = "factors", length = 2000)    private String  factors;

    @Enumerated(EnumType.STRING)
    @Column(name = "decision")
    private Decision decision;

    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private Status status = Status.PENDING;

    @CreationTimestamp
    @Column(name = "applied_at", updatable = false)
    private LocalDateTime appliedAt;

    public enum Decision { APPROVED, REJECTED, REVIEW }
    public enum Status   { PENDING, PROCESSING, COMPLETED, FAILED }

    public LoanApplication() {}

    // ── Builder ───────────────────────────────────────────────────────────
    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private final LoanApplication a = new LoanApplication();
        public Builder crn(String v)                  { a.crn = v;                  return this; }
        public Builder loanType(String v)             { a.loanType = v;             return this; }
        public Builder loanAmount(Integer v)          { a.loanAmount = v;           return this; }
        public Builder existingDebt(Integer v)        { a.existingDebt = v;         return this; }
        public Builder creditCards(Integer v)         { a.creditCards = v;          return this; }
        public Builder missedPayments(String v)       { a.missedPayments = v;       return this; }
        public Builder debtRatio(Integer v)           { a.debtRatio = v;            return this; }
        public Builder scoreAtApplication(Integer v)  { a.scoreAtApplication = v;   return this; }
        public Builder factors(String v)              { a.factors = v;              return this; }
        public Builder decision(Decision v)           { a.decision = v;             return this; }
        public Builder status(Status v)               { a.status = v;               return this; }
        public LoanApplication build()                { return a; }
    }

    // ── Getters ───────────────────────────────────────────────────────────
    public Long          getId()                 { return id; }
    public String        getCrn()               { return crn; }
    public String        getLoanType()          { return loanType; }
    public Integer       getLoanAmount()        { return loanAmount; }
    public Integer       getExistingDebt()      { return existingDebt; }
    public Integer       getCreditCards()       { return creditCards; }
    public String        getMissedPayments()    { return missedPayments; }
    public Integer       getDebtRatio()         { return debtRatio; }
    public Integer       getScoreAtApplication(){ return scoreAtApplication; }
    public String        getFactors()           { return factors; }
    public Decision      getDecision()          { return decision; }
    public Status        getStatus()            { return status; }
    public LocalDateTime getAppliedAt()         { return appliedAt; }

    // ── Setters ───────────────────────────────────────────────────────────
    public void setId(Long v)                    { this.id = v; }
    public void setCrn(String v)                 { this.crn = v; }
    public void setLoanType(String v)            { this.loanType = v; }
    public void setLoanAmount(Integer v)         { this.loanAmount = v; }
    public void setExistingDebt(Integer v)       { this.existingDebt = v; }
    public void setCreditCards(Integer v)        { this.creditCards = v; }
    public void setMissedPayments(String v)      { this.missedPayments = v; }
    public void setDebtRatio(Integer v)          { this.debtRatio = v; }
    public void setScoreAtApplication(Integer v) { this.scoreAtApplication = v; }
    public void setFactors(String v)             { this.factors = v; }
    public void setDecision(Decision v)          { this.decision = v; }
    public void setStatus(Status v)              { this.status = v; }
}
