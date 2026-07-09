package uk.creditengine.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import uk.creditengine.dto.ScoreRequestMsg;
import uk.creditengine.dto.ScoringWeightsDto;
import uk.creditengine.model.LoanApplication;

import java.util.ArrayList;
import java.util.List;

/**
 * UK Credit Scoring Engine — Experian 0–999 scale.
 * Weights are live-editable from the Developer UI via ScoringWeightsDto.
 */
@Service
public class ScoringEngine {

    private static final Logger log = LoggerFactory.getLogger(ScoringEngine.class);

    /** Live weights — updated by Developer UI without restart */
    private ScoringWeightsDto weights = new ScoringWeightsDto();

    public ScoringWeightsDto getWeights()                      { return weights; }
    public void setWeights(ScoringWeightsDto w)               { this.weights = w; log.info("Scoring weights updated by developer"); }

    public Result score(ScoreRequestMsg msg) {
        int pts = 500;
        List<String> factors = new ArrayList<>();
        ScoringWeightsDto w = weights;

        // Employment
        switch (safe(msg.getEmployment(), "employed")) {
            case "employed"      -> { pts += w.getEmployed();    factors.add("✓ Full-time employment verified"); }
            case "contractor"    -> { pts += w.getContractor();  factors.add("✓ Contractor — stable contract income"); }
            case "self-employed" -> { pts += w.getSelfEmployed();factors.add("⚠ Self-employed — variable income risk"); }
            case "part-time"     -> { pts += w.getPartTime();    factors.add("⚠ Part-time employment"); }
            case "retired"       -> { pts += w.getRetired();     factors.add("✓ Retired — pension income"); }
            default              -> { pts += w.getUnemployed();  factors.add("✗ Currently unemployed — high risk"); }
        }

        // Loan-to-income
        int income = safeInt(msg.getIncome(), 25000);
        int loan   = safeInt(msg.getLoanAmount(), 5000);
        double lti = income > 0 ? (double) loan / income : 10.0;
        if      (lti < 0.5) { pts += w.getLtiVeryLow();  factors.add("✓ Loan well within annual income"); }
        else if (lti < 1.0) { pts += w.getLtiLow();      factors.add("✓ Acceptable loan-to-income ratio"); }
        else if (lti < 2.0) { pts += w.getLtiMed();      factors.add("⚠ Moderate loan-to-income ratio"); }
        else if (lti < 4.0) { pts += w.getLtiHigh();     factors.add("⚠ High loan-to-income ratio"); }
        else                { pts += w.getLtiVeryHigh(); factors.add("✗ Loan exceeds 4× annual income"); }

        // Debt-to-income
        int debt   = safeInt(msg.getExistingDebt(), 0);
        int dti    = income > 0 ? (int)((double)(debt + loan) / income * 100) : 100;
        if      (dti < 20) { pts += w.getDtiVeryLow();  factors.add("✓ Low debt burden"); }
        else if (dti < 35) { pts += w.getDtiLow();      factors.add("✓ Manageable debt level"); }
        else if (dti < 50) { pts += w.getDtiMed();      factors.add("⚠ Moderate debt-to-income (35–50%)"); }
        else if (dti < 70) { pts += w.getDtiHigh();     factors.add("⚠ Elevated debt burden"); }
        else               { pts += w.getDtiVeryHigh(); factors.add("✗ Debt-to-income > 70% — critical risk"); }

        // Missed payments
        switch (safe(msg.getMissedPayments(), "none")) {
            case "none" -> { pts += w.getMissedNone();  factors.add("✓ No missed payments in 12 months"); }
            case "1"    -> { pts += w.getMissed1();     factors.add("⚠ 1 missed payment — CCJ risk"); }
            case "2"    -> { pts += w.getMissed2();     factors.add("✗ 2 missed payments — defaults risk"); }
            default     -> { pts += w.getMissed3Plus(); factors.add("✗ 3+ missed payments — near default"); }
        }

        // Credit cards
        int cards = safeInt(msg.getCreditCards(), 0);
        if      (cards == 0) { pts += w.getCards0();    factors.add("✓ No revolving credit"); }
        else if (cards == 1) { pts += w.getCards1();    factors.add("✓ Responsible single credit card"); }
        else if (cards == 2) { pts += w.getCards2();    factors.add("⚠ Multiple credit lines"); }
        else                 { pts += w.getCards3Plus();factors.add("✗ High credit card count"); }

        // Loan purpose
        switch (safe(msg.getLoanType(), "personal")) {
            case "mortgage"           -> pts += w.getMortgage();
            case "car"                -> pts += w.getCar();
            case "business"           -> pts += w.getBusiness();
            case "debt-consolidation" -> pts += w.getDebtConsolidat();
        }

        int finalScore = Math.max(300, Math.min(999, pts));
        String band    = finalScore >= 800 ? "Excellent" : finalScore >= 700 ? "Good" : finalScore >= 600 ? "Fair" : "Poor";
        LoanApplication.Decision decision =
            finalScore >= w.getApprovedThresh() ? LoanApplication.Decision.APPROVED :
            finalScore >= w.getReviewThresh()   ? LoanApplication.Decision.REVIEW   :
                                                  LoanApplication.Decision.REJECTED;

        log.info("SCORED crn={} score={} band={} decision={}", msg.getCrn(), finalScore, band, decision);
        return new Result(finalScore, band, decision, factors, dti);
    }

    private String safe(String v, String def) { return v != null && !v.isBlank() ? v : def; }
    private int safeInt(Integer v, int def)   { return v != null ? v : def; }

    public record Result(int score, String band, LoanApplication.Decision decision, List<String> factors, int debtRatio) {}
}
