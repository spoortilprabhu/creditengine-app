package uk.creditengine.seeder;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import uk.creditengine.dto.ScoreRequestMsg;
import uk.creditengine.model.Customer;
import uk.creditengine.model.LoanApplication;
import uk.creditengine.repository.CustomerRepository;
import uk.creditengine.repository.LoanApplicationRepository;
import uk.creditengine.service.ScoringEngine;

import java.time.LocalDateTime;
import java.util.Random;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final CustomerRepository        customerRepo;
    private final LoanApplicationRepository loanRepo;
    private final ScoringEngine             scoringEngine;
    private final ObjectMapper              objectMapper;

    public DataSeeder(CustomerRepository customerRepo,
                      LoanApplicationRepository loanRepo,
                      ScoringEngine scoringEngine,
                      ObjectMapper objectMapper) {
        this.customerRepo  = customerRepo;
        this.loanRepo      = loanRepo;
        this.scoringEngine = scoringEngine;
        this.objectMapper  = objectMapper;
    }

    private static final Random RNG = new Random(42);

    @Override
    public void run(String... args) throws Exception {
        if (customerRepo.count() >= 50) {
            log.info("DataSeeder: {} customers already present, skipping.", customerRepo.count());
            return;
        }
        log.info("DataSeeder: seeding 100 UK customers into PostgreSQL...");
        seed();
        log.info("DataSeeder: complete — {} customers seeded.", customerRepo.count());
    }

    private void seed() throws Exception {
        String[] firstNames = {
            "James","Oliver","Harry","George","Noah","Jack","Charlie","Jacob","Alfie","Freddie",
            "Sophia","Olivia","Emily","Isla","Ava","Mia","Isabella","Poppy","Ella","Amelia",
            "Priya","Arjun","Ananya","Rahul","Divya","Mohammed","Fatima","Hassan","Aisha","Omar",
            "Amara","Kofi","Yemi","Chioma","Seun","Chen","Wei","Mei","Jing","Li",
            "Sophie","Emma","Charlotte","Grace","Lucy","Thomas","William","Henry","Edward","Samuel"
        };
        String[] lastNames = {
            "Smith","Jones","Williams","Taylor","Brown","Davies","Evans","Wilson","Thomas","Roberts",
            "Johnson","White","Martin","Thompson","Walker","Harris","Lewis","Robinson","Clark","Hall",
            "Patel","Singh","Khan","Ahmed","Ali","Sharma","Gupta","Mehta","Nair","Iyer",
            "Okafor","Mensah","Adeyemi","Eze","Osei","Zhang","Wang","Liu","Chen","Yang",
            "O'Brien","Murphy","Walsh","Kelly","Byrne","Campbell","Stewart","Morrison","Fraser","MacDonald"
        };
        String[] postcodes  = {"EC1A 1BB","SW1A 2AA","W1A 1AA","E1 6AN","N1 9GU","SE1 7PB","M1 1AE","B1 1BB","LS1 1BA","E14 5AB"};
        String[] empStatus  = {"employed","employed","employed","employed","self-employed","contractor","part-time","retired","unemployed","employed"};
        String[] loanTypes  = {"car","mortgage","personal","business","debt-consolidation","car","personal","mortgage","car","personal"};
        String[] employers  = {"NHS","Barclays","HSBC","Deloitte","PwC","Tesco","Amazon UK","BT Group","Self","Contractor"};
        String[] missedOpts = {"none","none","none","none","none","none","none","1","2","3+"};

        for (int i = 0; i < 100; i++) {
            String crn    = String.format("CRN-UK-%05d", i + 1);
            String emp    = empStatus[RNG.nextInt(empStatus.length)];
            int    income = 18000 + RNG.nextInt(82000);
            int    loan   = 2000  + RNG.nextInt(148000);
            int    debt   = RNG.nextInt(30000);
            int    cards  = RNG.nextInt(4);
            String missed = missedOpts[RNG.nextInt(missedOpts.length)];
            String lType  = loanTypes[RNG.nextInt(loanTypes.length)];

            Customer c = Customer.builder()
                .crn(crn)
                .firstName(firstNames[RNG.nextInt(firstNames.length)])
                .lastName(lastNames[RNG.nextInt(lastNames.length)])
                .dateOfBirth(String.format("19%02d-%02d-%02d", 60 + RNG.nextInt(35), 1 + RNG.nextInt(12), 1 + RNG.nextInt(28)))
                .postcode(postcodes[RNG.nextInt(postcodes.length)])
                .email(crn.toLowerCase().replace("-", "") + "@example.co.uk")
                .phone("07" + String.format("%09d", 700000000L + RNG.nextInt(99999999)))
                .employmentStatus(emp)
                .annualIncome(income)
                .employerName(employers[RNG.nextInt(employers.length)])
                .creditCards(RNG.nextInt(4))
                .missedPayments(missedOpts[RNG.nextInt(missedOpts.length)])
                .build();
            customerRepo.save(c);

            // Score inline (no RabbitMQ for seed data)
            ScoreRequestMsg msg = ScoreRequestMsg.builder()
                .crn(crn).applicationId(null)
                .employment(emp).income(income)
                .loanAmount(loan).loanType(lType)
                .existingDebt(debt).creditCards(cards).missedPayments(missed)
                .build();
            ScoringEngine.Result result = scoringEngine.score(msg);

            LoanApplication app = LoanApplication.builder()
                .crn(crn).loanType(lType).loanAmount(loan)
                .existingDebt(debt).creditCards(cards).missedPayments(missed)
                .scoreAtApplication(result.score()).debtRatio(result.debtRatio())
                .factors(objectMapper.writeValueAsString(result.factors()))
                .decision(result.decision()).status(LoanApplication.Status.COMPLETED)
                .build();
            loanRepo.save(app);

            c.setCreditScore(result.score());
            c.setScoreBand(result.band());
            c.setScoreUpdated(LocalDateTime.now().minusDays(RNG.nextInt(365)));
            customerRepo.save(c);
        }
    }
}
