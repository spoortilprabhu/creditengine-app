package uk.creditengine.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Service;
import uk.creditengine.dto.CustomerProfileDto;
import uk.creditengine.dto.ScoreRequestMsg;
import uk.creditengine.model.Customer;
import uk.creditengine.model.LoanApplication;
import uk.creditengine.repository.CustomerRepository;
import uk.creditengine.repository.LoanApplicationRepository;

import java.time.LocalDateTime;

@Service
public class ScoreCalculatorWorker {

    private static final Logger log = LoggerFactory.getLogger(ScoreCalculatorWorker.class);

    private final ScoringEngine             scoringEngine;
    private final CustomerRepository        customerRepo;
    private final LoanApplicationRepository loanRepo;
    private final CacheService              cacheService;
    private final ObjectMapper              objectMapper;

    public ScoreCalculatorWorker(ScoringEngine scoringEngine,
                                  CustomerRepository customerRepo,
                                  LoanApplicationRepository loanRepo,
                                  CacheService cacheService,
                                  ObjectMapper objectMapper) {
        this.scoringEngine = scoringEngine;
        this.customerRepo  = customerRepo;
        this.loanRepo      = loanRepo;
        this.cacheService  = cacheService;
        this.objectMapper  = objectMapper;
    }

    @RabbitListener(queues = "${app.rabbitmq.score-queue}",
                    containerFactory = "rabbitListenerContainerFactory")
    public void onScoreRequest(ScoreRequestMsg msg) {
        log.info("AMQP CONSUME score.request crn={} appId={}", msg.getCrn(), msg.getApplicationId());

        LoanApplication app = null;
        try {
            app = loanRepo.findById(msg.getApplicationId()).orElseThrow();
            app.setStatus(LoanApplication.Status.PROCESSING);
            loanRepo.save(app);

            ScoringEngine.Result result = scoringEngine.score(msg);

            app.setScoreAtApplication(result.score());
            app.setDebtRatio(result.debtRatio());
            app.setFactors(objectMapper.writeValueAsString(result.factors()));
            app.setDecision(result.decision());
            app.setStatus(LoanApplication.Status.COMPLETED);
            loanRepo.save(app);
            log.info("PostgreSQL WRITE loan appId={} score={}", app.getId(), result.score());

            Customer customer = customerRepo.findByCrn(msg.getCrn()).orElseThrow();
            customer.setCreditScore(result.score());
            customer.setScoreBand(result.band());
            customer.setScoreUpdated(LocalDateTime.now());
            customerRepo.save(customer);

            // Evict stale GemFire entry, write fresh profile
            cacheService.evict(msg.getCrn());
            Customer fresh = customerRepo.findByCrn(msg.getCrn()).orElseThrow();
            fresh.getLoanApplications().size(); // force eager load
            CustomerProfileDto profile = CustomerProfileDto.from(fresh, "GEMFIRE");
            cacheService.put(msg.getCrn(), profile);
            log.info("GemFire WRITE crn={} score={}", msg.getCrn(), result.score());

        } catch (Exception e) {
            log.error("SCORING FAILED crn={} appId={} — {}", msg.getCrn(), msg.getApplicationId(), e.getMessage(), e);
            if (app != null) {
                app.setStatus(LoanApplication.Status.FAILED);
                loanRepo.save(app);
            }
        }
    }
}
