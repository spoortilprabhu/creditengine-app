package uk.creditengine.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import uk.creditengine.dto.*;
import uk.creditengine.model.Customer;
import uk.creditengine.model.LoanApplication;
import uk.creditengine.repository.CustomerRepository;
import uk.creditengine.repository.LoanApplicationRepository;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class CustomerService {

    private static final Logger log = LoggerFactory.getLogger(CustomerService.class);

    private final CustomerRepository        customerRepo;
    private final LoanApplicationRepository loanRepo;
    private final CacheService              cacheService;
    private final RabbitTemplate            rabbitTemplate;
    private final ScoringEngine             scoringEngine;

    @Value("${app.rabbitmq.exchange}")          private String exchange;
    @Value("${app.rabbitmq.score-routing-key}") private String routingKey;

    public CustomerService(CustomerRepository customerRepo,
                           LoanApplicationRepository loanRepo,
                           CacheService cacheService,
                           RabbitTemplate rabbitTemplate,
                           ScoringEngine scoringEngine) {
        this.customerRepo   = customerRepo;
        this.loanRepo       = loanRepo;
        this.cacheService   = cacheService;
        this.rabbitTemplate = rabbitTemplate;
        this.scoringEngine  = scoringEngine;
    }

    // ── Create ────────────────────────────────────────────────────────────
    public CustomerProfileDto createCustomer(CustomerRequest req) {
        String crn = generateCrn();
        Customer c = Customer.builder()
            .crn(crn).firstName(req.getFirstName()).lastName(req.getLastName())
            .dateOfBirth(req.getDateOfBirth()).postcode(req.getPostcode())
            .email(req.getEmail()).phone(req.getPhone())
            .employmentStatus(req.getEmployment()).annualIncome(req.getIncome())
            .employerName(req.getEmployerName()).build();
        customerRepo.save(c);
        log.info("PostgreSQL WRITE new customer crn={}", crn);
        cacheService.evictAllAnalytics();

        if (req.getLoanType() != null && req.getLoanAmount() != null) {
            addLoanInternal(c, req.getLoanType(), req.getLoanAmount());
        }
        return getProfile(crn);
    }

    // ── Update ────────────────────────────────────────────────────────────
    public CustomerProfileDto updateCustomer(String crn, CustomerRequest req) {
        Customer c = customerRepo.findByCrn(crn)
            .orElseThrow(() -> new NoSuchElementException("Customer not found: " + crn));
        c.setFirstName(req.getFirstName());
        c.setLastName(req.getLastName());
        c.setDateOfBirth(req.getDateOfBirth());
        c.setPostcode(req.getPostcode());
        c.setEmail(req.getEmail());
        c.setPhone(req.getPhone());
        c.setEmploymentStatus(req.getEmployment());
        c.setAnnualIncome(req.getIncome());
        c.setEmployerName(req.getEmployerName());
        customerRepo.save(c);
        cacheService.evict(crn);
        cacheService.evictAllAnalytics();
        log.info("Customer UPDATED crn={}, GemFire evicted", crn);
        return getProfile(crn);
    }

    // ── Update contact (customer self-service: email + phone only) ────────
    public CustomerProfileDto updateContact(String crn, String email, String phone) {
        Customer c = customerRepo.findByCrn(crn)
            .orElseThrow(() -> new NoSuchElementException("Customer not found: " + crn));
        if (email != null && !email.isBlank()) c.setEmail(email.trim());
        if (phone != null && !phone.isBlank()) c.setPhone(phone.trim());
        customerRepo.save(c);
        cacheService.evict(crn);
        log.info("Contact UPDATED crn={}", crn);
        return getProfile(crn);
    }

    // ── Delete customer + evict GemFire ──────────────────────────────────
    public void deleteCustomer(String crn) {
        customerRepo.findByCrn(crn)
            .orElseThrow(() -> new NoSuchElementException("Customer not found: " + crn));
        loanRepo.findByCrnOrderByAppliedAtDesc(crn).forEach(loanRepo::delete);
        customerRepo.deleteById(crn);
        cacheService.evict(crn);
        cacheService.evictAllAnalytics();
        log.info("Customer DELETED crn={} — PostgreSQL + GemFire cleared", crn);
    }

    // ── Add loan (simplified — only type + amount, rest from customer record) ──
    public CustomerProfileDto addLoan(LoanRequest req) {
        Customer c = customerRepo.findByCrn(req.getCrn())
            .orElseThrow(() -> new NoSuchElementException("Customer not found: " + req.getCrn()));
        addLoanInternal(c, req.getLoanType(), req.getLoanAmount());
        return getProfile(req.getCrn());
    }

    private void addLoanInternal(Customer c, String loanType, int loanAmount) {
        int existingDebt = loanRepo.findByCrnOrderByAppliedAtDesc(c.getCrn())
            .stream()
            .filter(l -> l.getDecision() == LoanApplication.Decision.APPROVED)
            .mapToInt(l -> l.getLoanAmount() != null ? l.getLoanAmount() : 0)
            .sum();

        int    creditCards    = safeInt(c.getCreditCards(), 0);
        String missedPayments = safe(c.getMissedPayments(), "none");

        LoanApplication app = LoanApplication.builder()
            .crn(c.getCrn()).loanType(loanType).loanAmount(loanAmount)
            .existingDebt(existingDebt).creditCards(creditCards)
            .missedPayments(missedPayments)
            .status(LoanApplication.Status.PENDING).build();
        loanRepo.save(app);
        cacheService.evictAllAnalytics();

        ScoreRequestMsg msg = ScoreRequestMsg.builder()
            .crn(c.getCrn()).applicationId(app.getId())
            .employment(c.getEmploymentStatus()).income(c.getAnnualIncome())
            .loanAmount(loanAmount).loanType(loanType)
            .existingDebt(existingDebt).creditCards(creditCards)
            .missedPayments(missedPayments).build();
        rabbitTemplate.convertAndSend(exchange, routingKey, msg);
        log.info("AMQP PUBLISH score.request crn={} appId={} type={} amount={}",
            c.getCrn(), app.getId(), loanType, loanAmount);
    }

    // ── Simulate (customer self-service calculator — no actual application) ──
    public SimulateResult simulate(LoanSimulateRequest req) {
        Customer c = customerRepo.findByCrn(req.getCrn())
            .orElseThrow(() -> new NoSuchElementException("Customer not found: " + req.getCrn()));

        int existingDebt = loanRepo.findByCrnOrderByAppliedAtDesc(c.getCrn())
            .stream()
            .filter(l -> l.getDecision() == LoanApplication.Decision.APPROVED)
            .mapToInt(l -> l.getLoanAmount() != null ? l.getLoanAmount() : 0)
            .sum();

        ScoreRequestMsg msg = ScoreRequestMsg.builder()
            .crn(c.getCrn()).applicationId(null)
            .employment(c.getEmploymentStatus()).income(c.getAnnualIncome())
            .loanAmount(req.getLoanAmount()).loanType(req.getLoanType())
            .existingDebt(existingDebt)
            .creditCards(safeInt(c.getCreditCards(), 0))
            .missedPayments(safe(c.getMissedPayments(), "none"))
            .build();

        ScoringEngine.Result result = scoringEngine.score(msg);

        String summary = String.format(
            "Based on your current profile (employment: %s, income: £%,d/yr), " +
            "a %s loan of £%,d gives a projected score of %d/999 (%s). Decision: %s.",
            c.getEmploymentStatus(), safeInt(c.getAnnualIncome(), 0),
            req.getLoanType(), req.getLoanAmount(),
            result.score(), result.band(), result.decision().name());

        return SimulateResult.builder()
            .score(result.score()).band(result.band())
            .decision(result.decision().name().toLowerCase())
            .debtRatio(result.debtRatio())
            .factors(result.factors()).summary(summary)
            .build();
    }

    // ── Get profile (GemFire cache-aside) ─────────────────────────────────
    public CustomerProfileDto getProfile(String crn) {
        Optional<CustomerProfileDto> cached = cacheService.get(crn);
        if (cached.isPresent()) return cached.get();

        Customer c = customerRepo.findByCrn(crn)
            .orElseThrow(() -> new NoSuchElementException("Customer not found: " + crn));
        c.getLoanApplications().size();
        CustomerProfileDto profile = CustomerProfileDto.from(c, "POSTGRES");
        cacheService.put(crn, profile);
        return profile;
    }

    // ── Search ────────────────────────────────────────────────────────────
    public List<CustomerProfileDto> search(String q) {
        if (q == null || q.isBlank()) return List.of();
        if (q.toUpperCase().startsWith("CRN-"))
            return customerRepo.findByCrn(q.toUpperCase())
                .map(c -> List.of(CustomerProfileDto.from(c, "POSTGRES")))
                .orElse(List.of());
        if (q.matches("[A-Z]{1,2}\\d.*"))
            return customerRepo.findByPostcodeStartingWithIgnoreCase(q)
                .stream().map(c -> CustomerProfileDto.from(c, "POSTGRES")).toList();
        return customerRepo
            .findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCase(q, q)
            .stream().map(c -> CustomerProfileDto.from(c, "POSTGRES")).toList();
    }

    public List<CustomerProfileDto> getAllSummary(int limit) {
        return customerRepo.findAllByOrderByCreatedAtDesc()
            .stream().limit(limit)
            .map(c -> CustomerProfileDto.from(c, "POSTGRES")).toList();
    }

    // ── Analytics — GemFire cache-aside ──────────────────────────────────
    public QueryResultDto runQuery(String queryId) {
        Optional<QueryResultDto> cached = cacheService.getAnalytics(queryId);
        if (cached.isPresent()) return cached.get();

        QueryResultDto result = switch (queryId) {
            case "loan_by_type"      -> loanByType();
            case "decision_split"    -> decisionSplit();
            case "score_bands"       -> scoreBands();
            case "employment_mix"    -> employmentMix();
            case "avg_loan_by_type"  -> avgLoanByType();
            case "high_risk"         -> highRiskCustomers();
            case "income_bands"      -> incomeBands();
            case "postcode_hotspot"  -> postcodeHotspot();
            case "rejection_reasons" -> rejectionReasons();
            default -> throw new IllegalArgumentException("Unknown query: " + queryId);
        };

        cacheService.putAnalytics(queryId, result);
        return result;
    }

    // ── Stats — GemFire cache-aside ───────────────────────────────────────
    public Map<String, Object> getStats() {
        Optional<Map<String, Object>> cached = cacheService.getStats();
        if (cached.isPresent()) return cached.get();

        long total    = customerRepo.count();
        long approved = loanRepo.countByDecision(LoanApplication.Decision.APPROVED);
        long pending  = loanRepo.findPending().size();
        Double avg    = customerRepo.averageCreditScore();
        Map<String, Object> stats = Map.of(
            "totalCustomers", total,
            "approvedLoans",  approved,
            "pendingScore",   pending,
            "avgScore",       avg != null ? Math.round(avg) : 0);

        cacheService.putStats(stats);
        return stats;
    }

    // ── Login ─────────────────────────────────────────────────────────────
    public Map<String, String> login(String username, String password) {
        if ("manager".equals(username) && "manager123".equals(password))
            return Map.of("role", "account_manager", "name", "Sarah Mitchell", "id", "manager");
        if ("developer".equals(username) && "dev123".equals(password))
            return Map.of("role", "developer", "name", "Dev Portal", "id", "developer");

        if ("credit123".equals(password) && username.toUpperCase().startsWith("CRN-")) {
            String crn = username.toUpperCase();
            return customerRepo.findByCrn(crn)
                .map(c -> Map.of(
                    "role", "customer",
                    "name", c.getFirstName() + " " + c.getLastName(),
                    "id",   crn))
                .orElseThrow(() -> new NoSuchElementException("Invalid credentials"));
        }
        throw new NoSuchElementException("Invalid credentials");
    }

    // ── Analytics private methods ─────────────────────────────────────────
    private QueryResultDto loanByType() {
        List<Object[]> raw = loanRepo.countGroupByLoanType();
        long total = raw.stream().mapToLong(r -> (Long) r[1]).sum();
        List<Map<String, Object>> rows = raw.stream().map(r ->
            Map.<String, Object>of(
                "loanType", r[0],
                "count",    r[1],
                "pct",      total > 0 ? Math.round((Long) r[1] * 100.0 / total) + "%" : "0%"))
            .collect(Collectors.toList());
        return QueryResultDto.builder()
            .queryName("Loan Applications by Type")
            .totalCount(total).rows(rows)
            .insight("Car and personal loans are typically most common in UK retail banking.")
            .build();
    }

    private QueryResultDto decisionSplit() {
        List<Object[]> raw = loanRepo.countGroupByDecision();
        long total = raw.stream().mapToLong(r -> (Long) r[1]).sum();
        List<Map<String, Object>> rows = raw.stream().map(r ->
            Map.<String, Object>of(
                "decision", r[0].toString().toLowerCase(),
                "count",    r[1],
                "pct",      total > 0 ? Math.round((Long) r[1] * 100.0 / total) + "%" : "0%"))
            .collect(Collectors.toList());
        return QueryResultDto.builder()
            .queryName("Approval / Review / Rejection Split")
            .totalCount(total).rows(rows)
            .insight("FCA guidelines require documenting all rejection reasons for audit trail.")
            .build();
    }

    private QueryResultDto scoreBands() {
        long excellent = customerRepo.countByScoreRange(800, 999);
        long good      = customerRepo.countByScoreRange(700, 799);
        long fair      = customerRepo.countByScoreRange(600, 699);
        long poor      = customerRepo.countByScoreRange(300, 599);
        long total     = excellent + good + fair + poor;
        Double avg     = customerRepo.averageCreditScore();
        List<Map<String, Object>> rows = List.of(
            Map.of("band", "Excellent (800-999)", "count", excellent),
            Map.of("band", "Good (700-799)",      "count", good),
            Map.of("band", "Fair (600-699)",       "count", fair),
            Map.of("band", "Poor (300-599)",       "count", poor));
        return QueryResultDto.builder()
            .queryName("Customers by Credit Score Band")
            .totalCount(total).rows(rows)
            .insight(String.format("Portfolio average: %.0f/999. UK national average ~700 (Experian).",
                avg != null ? avg : 0))
            .build();
    }

    private QueryResultDto employmentMix() {
        String[] statuses = {"employed", "self-employed", "contractor", "part-time", "unemployed", "retired"};
        long total = customerRepo.count();
        List<Map<String, Object>> rows = Arrays.stream(statuses)
            .map(s -> Map.<String, Object>of(
                "employment", s,
                "count",      customerRepo.countByEmploymentStatus(s)))
            .collect(Collectors.toList());
        return QueryResultDto.builder()
            .queryName("Customers by Employment Status")
            .totalCount(total).rows(rows)
            .insight("High self-employed % increases income variance and portfolio risk.")
            .build();
    }

    private QueryResultDto avgLoanByType() {
        String[] types = {"car", "mortgage", "personal", "business", "debt-consolidation"};
        List<Map<String, Object>> rows = Arrays.stream(types)
            .map(t -> {
                Double avg = loanRepo.avgApprovedLoanAmount(t);
                return Map.<String, Object>of(
                    "loanType",    t,
                    "avgApproved", avg != null ? "£" + String.format("%,.0f", avg) : "N/A");
            }).collect(Collectors.toList());
        return QueryResultDto.builder()
            .queryName("Average Approved Loan Amount by Type")
            .totalCount(rows.size()).rows(rows)
            .insight("Mortgage averages highest. Debt consolidation reflects existing liabilities.")
            .build();
    }

    private QueryResultDto highRiskCustomers() {
        long poor    = customerRepo.countByScoreRange(300, 599);
        long total   = customerRepo.count();
        long noScore = total - customerRepo.countByScoreRange(300, 999);
        List<Map<String, Object>> rows = List.of(
            Map.of("category", "Poor score (300–599)", "count", poor),
            Map.of("category", "Score not computed",   "count", noScore),
            Map.of("category", "Total customers",      "count", total));
        return QueryResultDto.builder()
            .queryName("High Risk Customer Exposure")
            .totalCount(poor).rows(rows)
            .insight("Customers with score < 600 are automatically rejected per FCA responsible lending rules.")
            .build();
    }

    private QueryResultDto incomeBands() {
        String[] bands  = {"< £20k", "£20k–£35k", "£35k–£50k", "£50k–£75k", "> £75k"};
        int[][]  ranges = {{0, 19999}, {20000, 34999}, {35000, 49999}, {50000, 74999}, {75000, 999999}};
        List<Map<String, Object>> rows = new ArrayList<>();
        for (int i = 0; i < bands.length; i++) {
            int lo = ranges[i][0], hi = ranges[i][1];
            long count = customerRepo.findAll().stream()
                .filter(c -> c.getAnnualIncome() != null
                    && c.getAnnualIncome() >= lo
                    && c.getAnnualIncome() <= hi)
                .count();
            rows.add(Map.of("band", bands[i], "count", count));
        }
        return QueryResultDto.builder()
            .queryName("Customers by Annual Income Band")
            .totalCount(customerRepo.count()).rows(rows)
            .insight("Income distribution affects portfolio risk profile.")
            .build();
    }

    private QueryResultDto postcodeHotspot() {
        Map<String, Long> pMap = new HashMap<>();
        customerRepo.findAll().forEach(c -> {
            if (c.getPostcode() != null && c.getPostcode().length() >= 3) {
                String area = c.getPostcode().substring(0, Math.min(4, c.getPostcode().length())).trim();
                pMap.merge(area, 1L, Long::sum);
            }
        });
        List<Map<String, Object>> rows = pMap.entrySet().stream()
            .sorted((a, b) -> Long.compare(b.getValue(), a.getValue()))
            .limit(8)
            .map(e -> Map.<String, Object>of("postcode_area", e.getKey(), "count", e.getValue()))
            .collect(Collectors.toList());
        return QueryResultDto.builder()
            .queryName("Top Postcode Areas by Application Volume")
            .totalCount(customerRepo.count()).rows(rows)
            .insight("Geographic concentration risk — high volume in a single postcode area may indicate broker-driven applications.")
            .build();
    }

    private QueryResultDto rejectionReasons() {
        List<Object[]> raw = loanRepo.countGroupByDecision();
        long rejected = raw.stream()
            .filter(r -> "REJECTED".equals(r[0].toString()))
            .mapToLong(r -> (Long) r[1]).sum();
        List<Map<String, Object>> rows = List.of(
            Map.of("reason", "Score < 600 (auto-reject)", "estimated", rejected),
            Map.of("reason", "Debt-to-income > 70%",      "estimated", Math.round(rejected * 0.45)),
            Map.of("reason", "3+ missed payments",        "estimated", Math.round(rejected * 0.30)),
            Map.of("reason", "Loan-to-income > 4×",       "estimated", Math.round(rejected * 0.15)),
            Map.of("reason", "Unemployed applicant",      "estimated", Math.round(rejected * 0.10)));
        return QueryResultDto.builder()
            .queryName("Rejection Reason Analysis")
            .totalCount(rejected).rows(rows)
            .insight("FCA CONC rules require lenders to document reasons for credit refusal.")
            .build();
    }

    // ── Helpers ───────────────────────────────────────────────────────────
    private String generateCrn() {
        long maxSeq   = customerRepo.maxCrnSequence();
        long seq      = maxSeq + 1;
        String candidate = String.format("CRN-UK-%05d", seq);
        while (customerRepo.findByCrn(candidate).isPresent()) {
            seq++;
            candidate = String.format("CRN-UK-%05d", seq);
        }
        return candidate;
    }

    private String safe(String v, String def) { return v != null ? v : def; }
    private int safeInt(Integer v, int def)    { return v != null ? v : def; }
}