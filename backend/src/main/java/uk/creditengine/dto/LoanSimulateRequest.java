package uk.creditengine.dto;

/**
 * Customer self-service loan calculator request.
 * Used by the Customer persona to simulate "would my loan be approved?"
 */
public class LoanSimulateRequest {
    private String  crn;
    private String  loanType;
    private Integer loanAmount;

    public LoanSimulateRequest() {}

    public String  getCrn()        { return crn; }
    public String  getLoanType()   { return loanType; }
    public Integer getLoanAmount() { return loanAmount; }

    public void setCrn(String v)        { this.crn = v; }
    public void setLoanType(String v)   { this.loanType = v; }
    public void setLoanAmount(Integer v){ this.loanAmount = v; }
}
