package uk.creditengine.dto;

public class LoanSummaryDto {
    private Long    id;
    private String  loanType;
    private Integer loanAmount;
    private Integer debtRatio;
    private String  decision;
    private Integer scoreAtApplication;
    private String  appliedAt;

    public LoanSummaryDto() {}

    public static Builder builder() { return new Builder(); }
    public static class Builder {
        private final LoanSummaryDto o = new LoanSummaryDto();
        public Builder id(Long v)                  { o.id = v;                  return this; }
        public Builder loanType(String v)          { o.loanType = v;            return this; }
        public Builder loanAmount(Integer v)       { o.loanAmount = v;          return this; }
        public Builder debtRatio(Integer v)        { o.debtRatio = v;           return this; }
        public Builder decision(String v)          { o.decision = v;            return this; }
        public Builder scoreAtApplication(Integer v){ o.scoreAtApplication = v; return this; }
        public Builder appliedAt(String v)         { o.appliedAt = v;           return this; }
        public LoanSummaryDto build()              { return o; }
    }

    public Long    getId()                  { return id; }
    public String  getLoanType()            { return loanType; }
    public Integer getLoanAmount()          { return loanAmount; }
    public Integer getDebtRatio()           { return debtRatio; }
    public String  getDecision()            { return decision; }
    public Integer getScoreAtApplication()  { return scoreAtApplication; }
    public String  getAppliedAt()           { return appliedAt; }

    public void setId(Long v)                   { this.id = v; }
    public void setLoanType(String v)           { this.loanType = v; }
    public void setLoanAmount(Integer v)        { this.loanAmount = v; }
    public void setDebtRatio(Integer v)         { this.debtRatio = v; }
    public void setDecision(String v)           { this.decision = v; }
    public void setScoreAtApplication(Integer v){ this.scoreAtApplication = v; }
    public void setAppliedAt(String v)          { this.appliedAt = v; }
}
