# CreditEngine UK v2 — Complete Setup & Run Guide
**Real-Time Credit Scoring · Spring Boot + RabbitMQ + GemFire + PostgreSQL + React**

---

## Architecture Overview

```
┌──────────────────────────────────────────────────────────────────────────┐
│  WINDOWS VM (your machine)       │  LINUX VM (your servers)              │
│  ────────────────────────────    │  ──────────────────────────────────   │
│  Spring Boot API   :8080         │  GemFire Locator      :10334          │
│  React (Vite)      :3000         │  GemFire Cache Server :40404          │
│                                  │  RabbitMQ AMQP        :5672           │
│                                  │  RabbitMQ Mgmt UI     :15672          │
│                                  │  PostgreSQL           :5432           │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## Project Structure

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

---

## End-to-End Request Flow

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

---

## REST API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Check all 3 services |
| GET | `/api/stats` | Dashboard totals |
| GET | `/api/customers` | List all customers |
| GET | `/api/customers/{crn}` | Full profile (GemFire first) |
| POST | `/api/customers` | Create new customer |
| PUT | `/api/customers/{crn}` | Update customer (evicts cache) |
| POST | `/api/customers/{crn}/loans` | New loan -> RabbitMQ -> score |
| GET | `/api/customers/search?q=` | Search by name / CRN / postcode |
| GET | `/api/queries/{queryId}` | Analytics query |

**Query IDs:** `loan_by_type` · `decision_split` · `score_bands` · `employment_mix` · `avg_loan_by_type`

---

## Step 1 — Linux VM: PostgreSQL

```bash
sudo -u postgres psql << 'EOF'
CREATE DATABASE creditdb;
CREATE USER credituser WITH ENCRYPTED PASSWORD 'creditpass';
GRANT ALL PRIVILEGES ON DATABASE creditdb TO credituser;
\c creditdb
GRANT ALL ON SCHEMA public TO credituser;
EOF

# Allow remote connections
sudo nano /etc/postgresql/*/main/pg_hba.conf
# Add at the bottom:
#   host  creditdb  credituser  0.0.0.0/0  md5

sudo nano /etc/postgresql/*/main/postgresql.conf
# Change to:
#   listen_addresses = '*'

sudo systemctl restart postgresql
sudo ufw allow 5432/tcp
```

---

## Step 2 — Linux VM: RabbitMQ

```bash
sudo rabbitmq-plugins enable rabbitmq_management

# Allow guest login from remote IPs
sudo tee /etc/rabbitmq/rabbitmq.conf << 'EOF'
loopback_users = none
EOF

sudo systemctl restart rabbitmq-server
sudo ufw allow 5672/tcp
sudo ufw allow 15672/tcp

# Verify at http://YOUR_LINUX_IP:15672  (guest / guest)
```

Spring AMQP auto-declares the exchange and queues on startup — no manual setup needed.

---

## Step 3 — Linux VM: GemFire

```bash
export GEMFIRE_HOME=/opt/pivotal/gemfire   # adjust to your path

# Start locator
$GEMFIRE_HOME/bin/gfsh -e "
  start locator
    --name=locator1
    --dir=/tmp/gemfire/locator1
    --port=10334
    --bind-address=0.0.0.0
    --J=-Dgemfire.jmx-manager=true
    --J=-Dgemfire.jmx-manager-start=true
"

# Start cache server
$GEMFIRE_HOME/bin/gfsh -e "
  connect --locator=localhost[10334];
  start server
    --name=server1
    --dir=/tmp/gemfire/server1
    --server-port=40404
    --bind-address=0.0.0.0
    --locators=localhost[10334]
    --J=-Xmx512m
"

# Create region
$GEMFIRE_HOME/bin/gfsh -e "
  connect --locator=localhost[10334];
  create region --name=credit-cache --type=PARTITION_PERSISTENT
"

sudo ufw allow 10334/tcp
sudo ufw allow 40404/tcp
```

---

## Step 4 — Windows VM: Update application.properties

Open `backend/src/main/resources/application.properties` and set your Linux VM IP on these three lines:

```properties
spring.datasource.url=jdbc:postgresql://YOUR_LINUX_IP:5432/creditdb
spring.rabbitmq.host=YOUR_LINUX_IP
app.gemfire.locator-host=YOUR_LINUX_IP
```

---

## Step 5 — Windows VM: Build

Requires **Java 17+** and **Maven 3.8+**.

```powershell
cd backend
mvn clean package -DskipTests
```

---

## Step 6 — Windows VM: Run Spring Boot

```powershell
java -jar target\credit-engine-2.0.0.jar
```

Expected startup output:
```
GemFire ClientCache connected successfully
GemFire PROXY region 'credit-cache' ready
RabbitMQ connection established
DataSeeder: seeding 100 UK customers into PostgreSQL...
DataSeeder: complete — 100 customers seeded.
Started CreditEngineApplication in ~45s
```

Verify:
```
http://localhost:8080/api/health
```
```json
{
  "status": "UP",
  "api": "OK",
  "database": "OK — PostgreSQL",
  "queue": "OK — RabbitMQ",
  "cache": "OK — GemFire"
}
```

---

## Step 7 — Windows VM: Run React

Requires **Node.js 18+**.

```powershell
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000**

The Vite dev server proxies `/api/*` to `localhost:8080` — no CORS issues.

---

## Scoring Algorithm

Base: **500 points**, clamped to **300–999** (Experian UK scale).

| Factor | Best case | Worst case |
|--------|-----------|------------|
| Employment | +100 (employed) | -150 (unemployed) |
| Loan-to-income | +80 (< 0.5x) | -90 (> 4x) |
| Debt-to-income | +70 (< 20%) | -120 (> 70%) |
| Missed payments | +80 (none) | -200 (3+) |
| Credit cards | +30 (1 card) | -40 (3+) |
| Loan purpose | +30 (mortgage) | -30 (debt consolidation) |

**Decisions:** >= 750 APPROVED · 600-749 REVIEW · < 600 REJECTED

**Score bands:** 800-999 Excellent · 700-799 Good · 600-699 Fair · 300-599 Poor


---

## Deploy in CF


```console
cd frontend/
# Update cors in application.properties with frontend endpoint.
vim src/main/resources/application.properties

mvn clean package -DskipTests

cf push


cd backend/
# Update manifest.yml with API backend URL

npm install

npm run build 

cf push 

```

---

## Data Model

```
customers
  crn               PK  e.g. CRN-UK-00001
  first_name, last_name, date_of_birth, postcode, email, phone
  employment_status, annual_income, employer_name
  credit_score      latest score (updated after each loan scored)
  score_band        Excellent / Good / Fair / Poor
  score_updated, created_at, updated_at

loan_applications
  id                PK  auto-increment
  crn               FK  -> customers.crn
  loan_type         car / mortgage / personal / business / debt-consolidation
  loan_amount, existing_debt, credit_cards, missed_payments
  debt_ratio        computed debt-to-income %
  score_at_application  score at time of this specific loan
  factors           JSON array of scoring factors
  decision          APPROVED / REVIEW / REJECTED
  status            PENDING / PROCESSING / COMPLETED / FAILED
  applied_at

GemFire (credit-cache)
  Key:   CRN string
  Value: JSON CustomerProfileDto (full profile + all loans)
```

---

