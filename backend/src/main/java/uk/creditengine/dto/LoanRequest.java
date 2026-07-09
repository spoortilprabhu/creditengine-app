package uk.creditengine.dto;

/**
 * Simplified loan request — only loan type and amount.
 * All other scoring factors (employment, income, debt, missed payments)
 * are taken from the existing customer record in PostgreSQL.
 */
public class LoanRequest {
    private String  crn;
    private String  loanType;
    private Integer loanAmount;

    public LoanRequest() {}

    public String  getCrn()        { return crn; }
    public String  getLoanType()   { return loanType; }
    public Integer getLoanAmount() { return loanAmount; }

    public void setCrn(String v)        { this.crn = v; }
    public void setLoanType(String v)   { this.loanType = v; }
    public void setLoanAmount(Integer v){ this.loanAmount = v; }
}
