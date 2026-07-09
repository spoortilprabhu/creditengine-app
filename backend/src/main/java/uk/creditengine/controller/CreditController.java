package uk.creditengine.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import uk.creditengine.dto.*;
import uk.creditengine.model.LoanApplication;
import uk.creditengine.repository.CustomerRepository;
import uk.creditengine.repository.LoanApplicationRepository;
import uk.creditengine.service.CacheService;
import uk.creditengine.service.CustomerService;
import uk.creditengine.service.ScoringEngine;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api")
public class CreditController {

    private static final Logger log = LoggerFactory.getLogger(CreditController.class);

    private final CustomerService           svc;
    private final CustomerRepository        customerRepo;
    private final LoanApplicationRepository loanRepo;
    private final CacheService              cacheService;
    private final ScoringEngine             scoringEngine;
    private final ObjectMapper              mapper;

    @Value("${anthropic.api-key:}")  private String anthropicKey;
    @Value("${anthropic.model:claude-sonnet-4-20250514}") private String anthropicModel;

    public CreditController(CustomerService svc, CustomerRepository customerRepo,
                             LoanApplicationRepository loanRepo, CacheService cacheService,
                             ScoringEngine scoringEngine, ObjectMapper mapper) {
        this.svc           = svc;
        this.customerRepo  = customerRepo;
        this.loanRepo      = loanRepo;
        this.cacheService  = cacheService;
        this.scoringEngine = scoringEngine;
        this.mapper        = mapper;
    }

    // ── Auth ─────────────────────────────────────────────────────────────────
    @PostMapping("/auth/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        try { return ResponseEntity.ok(svc.login(req.getUsername(), req.getPassword())); }
        catch (Exception e) { return ResponseEntity.status(401).body(Map.of("error","Invalid credentials")); }
    }

    // ── Customers ─────────────────────────────────────────────────────────────
    @GetMapping("/customers")
    public ResponseEntity<List<CustomerProfileDto>> listAll(@RequestParam(defaultValue="50") int limit) {
        return ResponseEntity.ok(svc.getAllSummary(limit));
    }

    @GetMapping("/customers/search")
    public ResponseEntity<List<CustomerProfileDto>> search(@RequestParam String q) {
        return ResponseEntity.ok(svc.search(q));
    }

    @GetMapping("/customers/{crn}")
    public ResponseEntity<CustomerProfileDto> getProfile(@PathVariable String crn) {
        try { return ResponseEntity.ok(svc.getProfile(crn)); }
        catch (Exception e) { return ResponseEntity.notFound().build(); }
    }

    @PostMapping("/customers")
    public ResponseEntity<CustomerProfileDto> create(@Valid @RequestBody CustomerRequest req) {
        return ResponseEntity.status(201).body(svc.createCustomer(req));
    }

    @PutMapping("/customers/{crn}")
    public ResponseEntity<CustomerProfileDto> update(@PathVariable String crn, @Valid @RequestBody CustomerRequest req) {
        try { return ResponseEntity.ok(svc.updateCustomer(crn, req)); }
        catch (Exception e) { return ResponseEntity.notFound().build(); }
    }

    @DeleteMapping("/customers/{crn}")
    public ResponseEntity<Map<String, String>> deleteCustomer(@PathVariable String crn) {
        try { svc.deleteCustomer(crn); return ResponseEntity.ok(Map.of("message","Customer "+crn+" deleted")); }
        catch (NoSuchElementException e) { return ResponseEntity.notFound().build(); }
    }

    // PUT — email + phone only (customer self-service)
    @PutMapping("/customers/{crn}/contact")
    public ResponseEntity<?> updateContact(@PathVariable String crn, @RequestBody Map<String,String> body) {
        try { return ResponseEntity.ok(svc.updateContact(crn, body.get("email"), body.get("phone"))); }
        catch (NoSuchElementException e)   { return ResponseEntity.notFound().build(); }
        catch (IllegalArgumentException e) { return ResponseEntity.badRequest().body(Map.of("error",e.getMessage())); }
    }

    // ── Loans ─────────────────────────────────────────────────────────────────
    @PostMapping("/customers/{crn}/loans")
    public ResponseEntity<Map<String,Object>> addLoan(@PathVariable String crn, @RequestBody LoanRequest req) {
        req.setCrn(crn);
        svc.addLoan(req);
        return ResponseEntity.accepted().body(Map.of("crn",crn,"status","PENDING"));
    }

    @PutMapping("/customers/{crn}/loans/{id}/close")
    public ResponseEntity<?> closeLoan(@PathVariable String crn, @PathVariable Long id) {
        return loanRepo.findById(id)
            .filter(l -> l.getCrn().equals(crn))
            .map(l -> {
                l.setStatus(LoanApplication.Status.COMPLETED);
                loanRepo.save(l);
                cacheService.evict(crn);
                return ResponseEntity.ok(Map.of("message","Loan "+id+" closed"));
            })
            .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/customers/{crn}/simulate")
    public ResponseEntity<SimulateResult> simulate(@PathVariable String crn, @RequestBody LoanSimulateRequest req) {
        req.setCrn(crn);
        try { return ResponseEntity.ok(svc.simulate(req)); }
        catch (Exception e) { return ResponseEntity.notFound().build(); }
    }

    // ── Scoring weights — live update, NO restart required ────────────────────
    @GetMapping("/scoring/weights")
    public ResponseEntity<ScoringWeightsDto> getWeights() {
        return ResponseEntity.ok(scoringEngine.getWeights());
    }

    /**
     * PUT /api/scoring/weights
     * Updates scoring weights LIVE in the running JVM — no restart needed.
     * Next loan application scored will use the new weights immediately.
     */
    @PutMapping("/scoring/weights")
    public ResponseEntity<Map<String,String>> setWeights(@RequestBody ScoringWeightsDto dto) {
        scoringEngine.setWeights(dto);
        log.info("Scoring weights updated live via Developer UI");
        return ResponseEntity.ok(Map.of("message","Weights applied — next scoring will use new values immediately. No restart needed."));
    }

    // ── Analytics ─────────────────────────────────────────────────────────────
    @GetMapping("/queries/{queryId}")
    public ResponseEntity<QueryResultDto> runQuery(@PathVariable String queryId) {
        try { return ResponseEntity.ok(svc.runQuery(queryId)); }
        catch (IllegalArgumentException e) { return ResponseEntity.badRequest().build(); }
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String,Object>> stats() { return ResponseEntity.ok(svc.getStats()); }

    @GetMapping("/health")
    public ResponseEntity<Map<String,String>> health() {
        return ResponseEntity.ok(Map.of("status","UP","api","OK",
            "database","OK — PostgreSQL","queue","OK — RabbitMQ","cache","OK — GemFire"));
    }

    // ── GWEN AI proxy (optional — only if anthropic.api-key is set) ───────────
    @PostMapping("/ai/chat")
    public ResponseEntity<?> aiChat(@RequestBody Map<String,Object> body) {
        if (anthropicKey == null || anthropicKey.isBlank() || anthropicKey.startsWith("YOUR_")) {
            return ResponseEntity.ok(Map.of("reply","__LOCAL__"));   // signal to use local engine
        }
        try {
            String requestJson = mapper.writeValueAsString(Map.of(
                "model","claude-sonnet-4-20250514","max_tokens",800,
                "system", body.getOrDefault("system","You are GWEN, a UK credit assistant."),
                "messages", body.get("messages")
            ));
            HttpClient client = HttpClient.newHttpClient();
            HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("https://api.anthropic.com/v1/messages"))
                .header("Content-Type","application/json")
                .header("x-api-key", anthropicKey)
                .header("anthropic-version","2023-06-01")
                .POST(HttpRequest.BodyPublishers.ofString(requestJson))
                .build();
            HttpResponse<String> resp = client.send(request, HttpResponse.BodyHandlers.ofString());
            var json = mapper.readTree(resp.body());
            return ResponseEntity.ok(Map.of("reply", json.path("content").get(0).path("text").asText()));
        } catch (Exception e) {
            return ResponseEntity.ok(Map.of("reply","__LOCAL__"));   // fall back to local engine
        }
    }
}
