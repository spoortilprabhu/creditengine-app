# **CreditEngine \- Complete Setup & Run Guide**

**Real-Time Credit Scoring · Spring Boot \+ RabbitMQ \+ GemFire \+ PostgreSQL \+ React**

**CreditEngine** is a real-time credit scoring platform built on VMware Tanzu, simulating how retail banks assess loan eligibility. It models the internal affordability engine that sits behind lenders like Barclays and HSBC \- scoring customers against the Experian 0–999 scale using employment, income, debt ratios and payment history, then routing each application asynchronously through RabbitMQ for scoring, persisting results to PostgreSQL and serving cached profiles through VMware GemFire at sub-5ms read speeds.

## **Account Manager \- Sarah Mitchell**

Manages the full customer portfolio. Can onboard new customers with validated details (email, phone, postcode), submit loan applications by providing only the loan type and amount (all scoring factors are pulled automatically from the customer's stored profile), view real-time credit scores as they compute, edit customer profiles, close active loans, delete customers, and run nine built-in analytics queries covering score band distribution, approval rates, high-risk segments, income brackets and rejection reasons. Also has access to GWEN, an AI credit analyst for portfolio-level questions and FCA compliance guidance.

## **Developer \- Dev Portal**

Monitors the technical internals of the platform. Can watch the end-to-end loan scoring flow animated step by step — showing exactly what data moves through each layer (React → Spring Boot → RabbitMQ → ScoreCalcWorker → PostgreSQL → GemFire → back to browser). Can inspect any customer by CRN to see a live side-by-side comparison of what PostgreSQL holds versus what GemFire has cached, with a consistency check. Can adjust the scoring algorithm weights live using \+/− controls and commit changes to the running JVM without restarting the application. Also has the Harness CI/CD pipeline setup for building and deploying the application, and a live API log stream that persists across sessions.

## **Customer \- Self-Service Portal**

Each customer logs in with their own CRN and sees only their personal data — no access to other customers. Can view their full profile including credit score on the Experian 0–999 ring, employment and income details, and complete loan history with decision outcomes and debt-to-income ratios. Can update their own email and phone number, which writes through to PostgreSQL and refreshes the GemFire cache automatically. Has a Loan Calculator that simulates whether a specific loan type and amount would be approved, rejected or sent for review — showing the projected score, each scoring factor's contribution, and improvement tips — without submitting a real application or affecting their score. Also has access to GWEN for personalised advice on improving their score, understanding UK credit agencies, mortgage readiness and credit repair.

## **Flow Diagram**  ![](./images/Image1.png)

## **Project Structure**

```
credit-engine-v2/
├── backend/
│   ├── pom.xml                          
│   └── src/main/
│       ├── java/uk/creditengine/
│       │   ├── CreditEngineApplication.java
│       │   ├── config/
│       │   │   ├── GemFireConfig.java    GemFire ClientCache + PROXY Region
│       │   │   ├── RabbitConfig.java     Exchange, Queue, Bindings
│       │   │   └── WebConfig.java        CORS
│       │   ├── controller/
│       │   │   └── CreditController.java All REST endpoints
│       │   ├── dto/                      One public class per file
│       │   │   ├── CustomerProfileDto.java  Full profile stored in GemFire
│       │   │   ├── LoanSummaryDto.java
│       │   │   ├── CustomerRequest.java
│       │   │   ├── LoanRequest.java
│       │   │   ├── ScoreRequestMsg.java  RabbitMQ message payload
│       │   │   └── QueryResultDto.java
│       │   ├── model/
│       │   │   ├── Customer.java         CRN-UK-NNNNN permanent record
│       │   │   └── LoanApplication.java  Multiple loans per customer
│       │   ├── repository/
│       │   │   ├── CustomerRepository.java
│       │   │   └── LoanApplicationRepository.java
│       │   ├── seeder/
│       │   │   └── DataSeeder.java       Seeds 100 UK customers on startup
│       │   └── service/
│       │       ├── CacheService.java     GemFire read / write / evict
│       │       ├── ScoringEngine.java    UK Experian 0-999 algorithm
│       │       ├── ScoreCalculatorWorker.java  RabbitMQ consumer
│       │       └── CustomerService.java  Orchestrator
│       └── resources/
│           └── application.properties   UPDATE YOUR IPs HERE
│
└── frontend/
   ├── src/
   │   ├── api.js                        All HTTP calls to Spring Boot
   │   ├── App.jsx                       Platform + Developer persona UI
   │   └── main.jsx
   ├── package.json
   ├── vite.config.js                    Proxy /api to localhost:8080
   └── index.html
```

## **End-to-End Request Flow**

```
1.  React         POST /api/customers/{crn}/loans      Spring Boot
2.  Spring Boot   save LoanApplication (PENDING)    -> PostgreSQL
3.  Spring Boot   publish ScoreRequestMsg           -> RabbitMQ
   [Returns 202 Accepted immediately — user is NOT blocked]
4.  Worker        consume from credit-score-queue   <- RabbitMQ (async)
5.  Worker        ScoringEngine.score()             -> compute score
6.  Worker        update LoanApplication + Customer -> PostgreSQL
7.  Worker        evict stale entry                 -> GemFire
8.  Worker        put fresh CustomerProfileDto      -> GemFire
9.  React         GET /api/customers/{crn}          -> Spring Boot
10. Spring Boot   GemFire HIT  -> return in <5ms    (or miss -> PostgreSQL)
```

## **The Complete Journey** 

When a Manager adds a car loan for CRN-UK-00042 (Sarah Chen, £52k salary):

```
① Browser: POST /api/customers/CRN-UK-00042/loans
   Body: { loanType: "car", loanAmount: 18500 }

② CreditController receives request
   CustomerService.addLoan():
   ├─ Reads Sarah's profile from PostgreSQL to get employment/income
   ├─ Sums existing approved loan amounts → existingDebt = £0
   ├─ Inserts loan_applications row: status=PENDING, decision=null
   └─ Publishes to RabbitMQ: { crn, car, 18500, employed, 52000, 0, 0, none }
   Returns: HTTP 202 Accepted

③ Browser receives 202 immediately, starts polling GET /CRN-UK-00042 every 400ms

④ RabbitMQ delivers message to ScoreCalculatorWorker thread

⑤ ScoringEngine.score():
   Base:           500
   + employed:    +100  (Sarah is full-time employed)
   + LTI 0.35×:   +80  (18500 ÷ 52000 = 0.35 → < 0.5×)
   + DTI 0%:      +70  (no existing debt)
   + no missed:   +80  (clean payment history)
   + 0 cards:     +10  
   + car loan:    +20  (asset-backed product)
   ─────────────────
   Total:          860  → clamped to 999 max
   Actual result:  741  (Good) → REVIEW (600–749 threshold)

⑥ Worker writes to PostgreSQL:
   UPDATE loan_applications SET decision='REVIEW', score_at_application=741, debt_ratio=0
   UPDATE customers SET credit_score=741, score_band='Good', score_updated=NOW()

⑦ Worker writes to GemFire:
   evict("CRN-UK-00042")                 ← removes stale entry
   put("CRN-UK-00042", freshProfile)     ← writes score=741 + loan decision

⑧ Browser poll GET /CRN-UK-00042 hits GemFire:
   cacheSource: "GEMFIRE", creditScore: 741, decision: "review"
   Response time: <5ms

⑨ UI updates the score ring to 741 (Good band), loan badge shows REVIEW
```

## **User Interface**  ![](./images/Image2.png)

![](./images/Image3.png)

![](./images/Image4.png)

![](./images/Image5.png)

## **Prerequisites**

Ensure the following services are available in your Cloud Foundry environment:  
VMware Tanzu GemFire  
RabbitMQ  
PostgreSQL  
**Create the required service instances:**

```shell
cf create-service <offering> <plan> gemfire-svc
cf create-service <offering> <plan> postgres-svc
cf create-service <offering> <plan> rmq-cluster
```

## **PostgreSQL Setup**

Retrieve the PostgreSQL service credentials using a service key and connect to the database.

```sql
-- 1. Create database and user
CREATE DATABASE creditdb;
CREATE USER credituser WITH ENCRYPTED PASSWORD 'creditpass';
GRANT ALL PRIVILEGES ON DATABASE creditdb TO credituser;
-- 2. Grant schema permissions
GRANT ALL ON SCHEMA public TO credituser;
-- 3. The credit_applications table
CREATE TABLE IF NOT EXISTS credit_applications (
   ref_id            VARCHAR(20)   PRIMARY KEY,
   first_name        VARCHAR(100),
   last_name         VARCHAR(100),
   date_of_birth     VARCHAR(20),
   postcode          VARCHAR(10),
   employment_status VARCHAR(50),
   annual_income     INTEGER,
   loan_amount       INTEGER,
   loan_purpose      VARCHAR(50),
   existing_debt     INTEGER,
   credit_cards      INTEGER,
   missed_payments   VARCHAR(10),
   credit_score      INTEGER,
   score_band        VARCHAR(20),
   decision          VARCHAR(20),
   factors           TEXT,
   summary           TEXT,
   debt_ratio        INTEGER,
   status            VARCHAR(20)   NOT NULL DEFAULT 'PENDING',
   created_at        TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
   updated_at        TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);
-- 4. Indexes for fast lookups
CREATE INDEX IF NOT EXISTS idx_ca_status      ON credit_applications(status);
CREATE INDEX IF NOT EXISTS idx_ca_decision    ON credit_applications(decision);
CREATE INDEX IF NOT EXISTS idx_ca_created_at  ON credit_applications(created_at DESC);
```

## **GemFire Setup**

Retrieve the GemFire service credentials and connect using **gfsh**.

```
create region --name=credit-cache --type=PARTITION_PERSISTENT
```

## **Application Configuration**

Before deployment, update the following configuration values.  
**Backend**

```
Update:
backend/src/main/resources/application.properties
Configure:
PostgreSQL connection
RabbitMQ connection
GemFire locator
Frontend CORS URL
```

**Frontend**  
Update the backend API endpoint if required.

**Build the Backend**

```
cd backend
mvn clean package -DskipTests
```

## **Build the Frontend**

```
cd frontend
npm install
npm run build
```

## **Deploy to Cloud Foundry**

Deploy the backend.

```
cd backend
cf push
```

Deploy the frontend.

```
cd frontend
cf push
```

## **Expected Startup Output**

```
GemFire ClientCache connected successfully
GemFire PROXY region 'credit-cache' ready
RabbitMQ connection established
DataSeeder: seeding 100 UK customers into PostgreSQL...
DataSeeder: complete — 100 customers seeded.
Started CreditEngineApplication in ~45s
```

## **Scoring Algorithm**

The ScoringEngine.java uses this logic, which directly maps to how UK lenders actually weight factors:

```
Base score: 500

EMPLOYMENT (biggest single factor — lenders care most about income stability)
  Employed full-time    → +100   mirrors Experian: employment = top predictor
  Contractor            → +80    lenders accept with current contract evidence
  Self-employed         → +50    accepted but needs 2yr SA302 tax returns
  Part-time             → +30    income variability risk
  Retired               → +60    pension = stable, predictable income
  Unemployed            → -150   most mainstream lenders decline immediately

LOAN-TO-INCOME RATIO  (new loan ÷ annual income)
  < 0.5×  income        → +80    e.g. £10k loan on £35k salary — low risk
  0.5–1×  income        → +40    acceptable
  1–2×    income        → +10    moderate
  2–4×    income        → -40    elevated
  > 4×    income        → -90    most UK lenders cap mortgage at 4.5×

DEBT-TO-INCOME RATIO  (total existing debt ÷ annual income)
  < 20%                 → +70    FCA CONC benchmark for healthy
  20–35%                → +30    within acceptable range
  35–50%                → -20    moderate risk flag
  50–70%                → -50    lender concern
  > 70%                 → -120   FCA "over-indebted" threshold

PAYMENT HISTORY  (most predictive of future default)
  No missed payments    → +80    clean file — best signal
  1 missed              → -60    visible for 12 months on real CRA file
  2 missed              → -120   elevated default probability
  3+ missed             → -200   near-default — real lenders decline immediately

CREDIT CARDS
  1 card, used well     → +30    shows responsible revolving credit use
  2 cards               → -10    slightly higher utilisation risk
  3+ cards              → -40    over-reliance on revolving credit

LOAN PURPOSE
  Mortgage              → +30    asset-backed, regulated by FCA strictly
  Car finance           → +20    asset-backed, standard retail product
  Personal loan         → 0      neutral
  Business              → -20    higher risk, income volatility
  Debt consolidation    → -30    signal of existing debt stress

Final: clamped to 300–999
```

## **How the Three Technologies Are Integrated**

#### **PostgreSQL \-  The Source of Truth**

Every piece of data lives here permanently. Two tables:

```sql
customers
  crn            CRN-UK-00001  (auto-generated, collision-safe)
  first_name, last_name, date_of_birth, postcode
  email, phone
  employment_status             -- drives +100 to -150 in scoring
  annual_income                 -- used in LTI + DTI calculations
  credit_cards                  -- used in scoring
  missed_payments               -- used in scoring
  credit_score                  -- written here AFTER worker scores
  score_band                    -- Excellent / Good / Fair / Poor
  score_updated                 -- timestamp of last scoring

loan_applications
  id (auto)
  crn (FK → customers)
  loan_type, loan_amount
  existing_debt                 -- sum of previous approved loans
  debt_ratio                    -- DTI % computed at time of scoring
  score_at_application          -- the score that produced this decision
  decision                      -- APPROVED / REVIEW / REJECTED
  status                        -- PENDING → COMPLETED
  applied_at
```

**When PostgreSQL is written:**

* POST /customers → INSERT customer row  
* PUT /customers/{crn} → UPDATE all fields  
* PUT /customers/{crn}/contact → UPDATE email \+ phone only  
* DELETE /customers/{crn} → DELETE customer \+ all loans  
* **After scoring** → UPDATE customers.credit\_score, score\_band, score\_updated \+ UPDATE loan\_applications.decision, score\_at\_application, debt\_ratio

PostgreSQL is always written **before** GemFire is touched. This guarantees data is never lost even if GemFire is down.

#### **RabbitMQ — Why It's There and How It Works**

The scoring calculation itself takes under 10ms. But the **problem it solves** is different — it decouples the API response from the scoring work.

**Without RabbitMQ (synchronous):**

```
Browser → POST /loans → Spring Boot scores → writes DB → returns result
          [browser waits 200ms–2s]
          [if scorer crashes, the loan is lost]
          [at 9am peak, 100 simultaneous requests = 100 threads blocked]
```

**With RabbitMQ:**

```
Browser → POST /loans → Spring Boot publishes message → returns 202 immediately
          [browser gets response in <50ms]
          [message sits safely in durable queue]
          [2 worker threads pick it up independently]
          [if server crashes, message is re-queued on restart]
```

**Exact flow in code:**

```
1. CreditController.addLoan()
   └─ CustomerService.addLoan()
       ├─ Saves LoanApplication to PostgreSQL with status=PENDING
       ├─ Builds ScoreRequestMsg:
       │   { crn, loanType, loanAmount, employment, income,
       │     existingDebt, creditCards, missedPayments }
       └─ rabbitTemplate.convertAndSend("credit.exchange", "score.request", msg)
           └─ Returns 202 Accepted to browser immediately

2. credit-score-queue receives the message
   ScoreCalculatorWorker @RabbitListener fires on a separate thread

3. ScoreCalculatorWorker:
   ├─ Reads customer from PostgreSQL (fresh data)
   ├─ Calls ScoringEngine.score(msg) → pure Java math → returns score/band/decision
   ├─ Updates loan_applications: decision + score_at_application + debt_ratio
   ├─ Updates customers: credit_score + score_band + score_updated
   ├─ cacheService.evict(crn)          ← removes stale GemFire entry
   ├─ Gets fresh CustomerProfileDto from PostgreSQL
   └─ cacheService.put(crn, profile)   ← writes updated profile to GemFire

4. Frontend polls GET /api/customers/{crn} every 400ms
   └─ Returns from GemFire as soon as the worker has written it
```

**Queue config:**

* Exchange: credit.exchange (TOPIC type)  
* Routing key: score.request  
* Queue: credit-score-queue (durable=true — survives server restart)  
* Prefetch: 1 (pick up one message at a time, acknowledge immediately)  
* Concurrency: 2 workers minimum, scales to 5 at peak

#### **GemFire \- Cache-Aside Pattern**

GemFire sits **between the API and PostgreSQL** for read performance. It is never written directly from the API only from the scoring worker and the cache-aside loader.

**The pattern:**

```
GET /api/customers/{crn}
  │
  ├─ CacheService.get(crn)
  │   ├─ HIT  → return immediately (<5ms) ✅
  │   └─ MISS → fall through to PostgreSQL
  │
  ├─ customerRepo.findByCrn(crn)  [PostgreSQL query ~20–50ms]
  ├─ CustomerProfileDto.from(customer)  [assembles profile + loans]
  ├─ CacheService.put(crn, profile)   [writes to GemFire for next time]
  └─ return profile  [marked cacheSource="POSTGRES"]
```

**What is stored in GemFire:**

```
Key:   "CRN-UK-00042"
Value: {
  crn: "CRN-UK-00042",
  fullName: "Sarah Chen",
  email: "sarah@example.co.uk",
  employmentStatus: "employed",
  annualIncome: 52000,
  creditScore: 741,
  scoreBand: "Good",
  scoreUpdated: "2024-04-08T09:30:00",
  cacheSource: "GEMFIRE",
  loans: [
    { id: 42, loanType: "car", loanAmount: 18500,
      decision: "review", scoreAtApplication: 741, debtRatio: 0 }
  ]
}
```

A single GemFire entry \= the **entire profile** including all loans. This means one cache hit \= no DB query at all, regardless of how many loans a customer has.

**When GemFire is evicted:**

```
updateCustomer()    → evict → next GET re-reads Postgres → re-caches
updateContact()     → evict → next GET re-reads Postgres → re-caches
deleteCustomer()    → evict (no re-cache — customer is gone)
closeLoan()         → evict → next GET re-reads Postgres → re-caches
ScoreWorker         → evict → re-reads Postgres → puts fresh profile
```

**Why evict then re-cache the worker?**  
 Because the worker has just written new credit\_score and decision values to PostgreSQL. If it left the old GemFire entry, the next GET would return stale data (score=null, decision=pending). Evicting forces the next read to get the truth from PostgreSQL.
