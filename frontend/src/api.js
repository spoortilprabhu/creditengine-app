//const B="/api";
//const B = import.meta.env.VITE_API_BASE || "/api";
const B = (import.meta.env.VITE_BACKEND_URL || "http://localhost:8080") + "/api";
async function req(path,opts={}){
  const r=await fetch(`${B}${path}`,{headers:{"Content-Type":"application/json",...opts.headers},...opts});
  if(!r.ok) throw new Error(`${r.status} ${await r.text().catch(()=>r.statusText)}`);
  return r.json();
}
export const login          =(u,p)     =>req("/auth/login",{method:"POST",body:JSON.stringify({username:u,password:p})});
export const getHealth      =()        =>req("/health");
export const getStats       =()        =>req("/stats");
export const listCustomers  =(n=50)    =>req(`/customers?limit=${n}`);
export const getCustomer    =(crn)     =>req(`/customers/${crn}`);
export const searchC        =(q)       =>req(`/customers/search?q=${encodeURIComponent(q)}`);
export const createCustomer =(b)       =>req("/customers",             {method:"POST",  body:JSON.stringify(b)});
export const updateCustomer =(crn,b)   =>req(`/customers/${crn}`,      {method:"PUT",   body:JSON.stringify(b)});
export const deleteCustomer =(crn)     =>req(`/customers/${crn}`,      {method:"DELETE"});
export const updateContact  =(crn,b)   =>req(`/customers/${crn}/contact`,{method:"PUT", body:JSON.stringify(b)});
export const addLoan        =(crn,b)   =>req(`/customers/${crn}/loans`,{method:"POST",  body:JSON.stringify(b)});
export const closeLoan      =(crn,id)  =>req(`/customers/${crn}/loans/${id}/close`,{method:"PUT"});
export const simulateLoan   =(crn,b)   =>req(`/customers/${crn}/simulate`,{method:"POST",body:JSON.stringify(b)});
export const runQuery       =(id)      =>req(`/queries/${id}`);

export async function pollCustomer(crn,cb){
  for(let i=0;i<40;i++){
    const c=await getCustomer(crn);cb(c);
    const l=c.loans?.[0];
    if(!l||(l.decision&&l.decision!=="pending")) return c;
    await new Promise(r=>setTimeout(r,900));
  }
}

// GWEN — tries API first; falls back to local smart engine if no key configured
export async function askGWEN(context, msg, history=[]){
  try{
    const r=await fetch("/api/ai/chat",{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({system:context.systemPrompt, messages:[...history,{role:"user",content:msg}]})});
    if(r.ok){
      const d=await r.json();
      if(d.reply && d.reply!=="__LOCAL__") return d.reply;
    }
  }catch{}
  // No API key — use built-in local engine
  return localGWEN(context, msg, history);
}

// ── Local GWEN engine — fully offline, zero API key, zero cost ──────────────
// Handles natural conversation with broad keyword matching + smart fallback
function localGWEN(ctx, msg, history){
  const q = msg.toLowerCase().trim();
  const {score, band, employment, income, loans=[], name, crn} = ctx || {};
  const fn = name ? name.split(" ")[0] : "there";
  const sc = score || 0;
  const bd = band || (sc>=800?"Excellent":sc>=700?"Good":sc>=600?"Fair":sc>=300?"Poor":"Unknown");
  const emp = employment || "unknown";
  const inc = income ? `£${Number(income).toLocaleString("en-GB")}` : "unknown";
  const loanCount = loans.length;
  const approved = loans.filter(l=>l.decision==="approved").length;
  const rejected = loans.filter(l=>l.decision==="rejected").length;

  // ── Greetings & help requests ──────────────────────────────────────────────
  if (/^(hi|hello|hey|good|morning|afternoon|evening|howdy|greetings|yo)\b/.test(q) ||
      /\b(help me|help|hi gwen|hello gwen|hey gwen)\b/.test(q))
    return `Hi ${fn}! I'm GWEN, your UK credit assistant — I run completely offline, no internet needed.\n\nYour profile: Score **${sc||"not yet computed"}/999** (${bd}), employment: ${emp}, income: ${inc}.\n\nI can help you with:\n• Explaining your credit score\n• How to improve it\n• Loan eligibility & what lenders look for\n• UK credit agencies (Experian, Equifax, TransUnion)\n• Mortgages, missed payments, CCJs\n• Electoral roll, credit cards, affordability\n\nWhat would you like to know?`;

  // ── What can GWEN do ───────────────────────────────────────────────────────
  if (/what.*(can|do|you|gwen|help|know|tell)|who.*are.*you|what.*are.*you|your.*name|about.*gwen/.test(q))
    return `I'm GWEN — the built-in UK credit knowledge engine for CreditEngine. I run 100% in your browser, no API key or internet required.\n\nI know about:\n✓ UK credit scores (Experian 0–999 scale)\n✓ Experian, Equifax and TransUnion\n✓ How lenders decide (FCA rules, affordability)\n✓ What improves or damages your score\n✓ Mortgages, car loans, personal loans\n✓ CCJs, defaults, missed payments\n✓ Electoral roll, credit utilisation\n✓ Your specific profile (${fn}, ${sc}/999)\n\nAsk me anything!`;

  // ── Score explanation (very broad matching) ────────────────────────────────
  if (/score|credit|rating|number|points|999|experian/.test(q) && !/improve|boost|increas|fix|better|rais/.test(q)) {
    if (!sc) return `Your credit score hasn't been computed yet. It gets calculated the first time a loan application is processed via the RabbitMQ scoring pipeline. Go to the Loan Calculator tab and simulate a loan to trigger scoring.`;
    const detail = sc>=800
      ? `${sc}/999 is Excellent — you're in the top bracket. Major UK lenders (Barclays, HSBC, Lloyds, Nationwide) will offer their best rates. You'd qualify for mortgages at competitive APR, car finance at 0% deals, and most personal loans.`
      : sc>=700
      ? `${sc}/999 is Good — above the UK average of ~700. Most High Street lenders will approve you. Small improvements could push you to Excellent (800+) and unlock even better rates.`
      : sc>=600
      ? `${sc}/999 is Fair. Some lenders approve you; others may charge higher APR or request manual review. Focus on: consistent on-time payments, reducing debt below 35% of income, keeping credit card use below 30% of limits.`
      : `${sc}/999 is Poor — below 600, which is the mainstream lender threshold. Specialist lenders (Everyday Loans, Likely Loans) will still work with you, but at higher APR. With 6–12 months of clean payment history, scores in this range typically improve significantly.`;
    return `Your credit score: **${sc}/999** (${bd})\n\n${detail}\n\nThis score uses the Experian UK 0–999 scale. It was computed from your employment (${emp}), income (${inc}), loan history, debt levels and payment behaviour.`;
  }

  // ── How to improve (very broad) ────────────────────────────────────────────
  if (/improv|boost|increas|rais|fix|better|higher|worse|lower|change|what.*do|advice|tips|suggest|help.*score|score.*help/.test(q) ||
      /how.*can.*i|what.*should.*i|what.*help/.test(q)) {
    const tips = [];
    if (!sc) return `To build your credit score from scratch:\n\n1. Get a credit-builder card (Capital One Classic, Aqua, Vanquis) — use it for small purchases monthly, pay in full\n2. Register on the Electoral Roll at gov.uk/register-to-vote\n3. Set up direct debits so you never miss a bill\n4. Keep any credit card below 30% utilisation\n5. Don't apply for multiple products at once — each application leaves a hard search for 12 months\n\nWith consistent effort, most people with no history can reach 600+ within 6–9 months.`;
    if (emp==="unemployed") tips.push("🔴 Gaining employment would add the most points — employed status adds ~100 points in our scoring model");
    if (emp==="self-employed") tips.push("⚠️ Self-employed: maintain 2+ years of SA302 tax returns or certified accounts for lender confidence");
    if (rejected>0) tips.push("⚠️ Recent rejection: avoid applying for more credit for at least 3 months — hard searches stay visible for 12 months");
    tips.push("✓ Electoral Roll: register at gov.uk/register-to-vote — fastest single action, councils update in 2–4 weeks");
    tips.push("✓ Payment history: set up direct debits for every bill — even one missed payment drops score by 60+ points");
    tips.push("✓ Credit utilisation: keep credit card balance below 30% of your limit at all times");
    tips.push("✓ Existing debt: try to keep total debt below 35% of annual income (your DTI ratio)");
    tips.push("✓ Hard searches: space out credit applications by at least 3 months");
    if (sc<600) tips.push("✓ Credit builder: if no credit cards, get a credit-builder card and pay it in full monthly");
    return `Tips to improve your score (currently ${sc}/999 — ${bd}):\n\n${tips.join("\n")}\n\nRealistic timeline: consistent effort typically improves score by 50–150 points within 6–12 months.`;
  }

  // ── Loan eligibility / approval ────────────────────────────────────────────
  if (/loan|approv|eligible|qualify|borrow|lend|car.*financ|personal.*loan|get.*credit|apply/.test(q)) {
    if (!sc) return `Your score hasn't been computed yet — use the Loan Calculator tab to simulate a loan without submitting a real application.`;
    const eligible = sc>=750?"most mainstream lenders would approve you at competitive rates":
      sc>=600?"some lenders would approve you, though possibly at higher APR":
      "mainstream lenders are unlikely to approve — specialist lenders (higher APR) may help";
    return `Loan eligibility for ${fn} (score ${sc}/999 — ${bd}):\n\n${sc>=750?"✓":sc>=600?"⚠":"✗"} ${eligible}\n\nLenders look at:\n• Your credit score (${sc}/999)\n• Debt-to-income ratio (total debt ÷ income)\n• Loan-to-income ratio (new loan ÷ annual income — most cap at 4.5×)\n• Employment stability and length\n• Payment history (any missed payments or CCJs?)\n• Time at current address\n\nUse the **Loan Calculator** tab to simulate specific amounts and see the exact scoring factors without submitting a real application.`;
  }

  // ── Mortgage ───────────────────────────────────────────────────────────────
  if (/mortgage|house|property|home|first.*time|ftb|remortgage|buy.*property/.test(q)) {
    return `UK Mortgage requirements for ${fn} (score ${sc}/999):\n\n${sc>=700?"✓ Score qualifies for most High Street lenders":"⚠ Score may limit options — aim for 700+ for best choice"}\n\n• Minimum deposit: 5% (95% LTV), best rates at 25%+ deposit\n• Income multiple: most lenders cap at 4–4.5× annual income (${income ? `your max: ~£${Math.round(income*4.25).toLocaleString("en-GB")}` : ""})\n• Electoral Roll registration is essential for mortgage applications\n• 3+ years of credit history is preferred\n• No CCJs or defaults in the last 3 years for mainstream deals\n• Use a fee-free broker (L&C, Habito) — they use soft searches first, so no footprint\n\nBanks: Barclays, Halifax, Nationwide, HSBC all use Experian primarily.`;
  }

  // ── Missed payments / CCJ / default ───────────────────────────────────────
  if (/miss|late.*pay|ccj|court.*judgement|default|arrear|debt/.test(q)) {
    return `Impact of payment problems on your UK credit score:\n\n• 1 missed payment: -60 pts, visible on file for 12 months\n• 2 missed payments: -120 pts, elevated risk flag\n• 3+ missed payments or default: -200 pts, stays 6 years\n• CCJ (County Court Judgement): -200 to -350 pts, stays 6 years\n• Satisfied CCJ: still visible but less damaging\n\nIf you've already missed payments:\n✓ Pay any arrears immediately\n✓ Set up direct debits for everything going forward\n✓ Lenders weight recent behaviour more than old history — 12–18 months of clean payments makes a significant difference\n✓ You can negotiate with creditors to mark accounts as "satisfied" which helps\n\nYour current file shows: ${loanCount} application(s), ${approved} approved, ${rejected} rejected.`;
  }

  // ── UK Credit Reference Agencies ──────────────────────────────────────────
  if (/experian|equifax|transunion|callcredit|cra|credit.*agenc|credit.*report|credit.*file|free.*report/.test(q)) {
    return `The three UK Credit Reference Agencies (CRAs):\n\n📊 Experian (0–999 scale)\nLargest UK CRA. Used by Barclays, HSBC, Lloyds, Nationwide, Santander. Score >880 = Excellent. Free report via experian.com (limited) or full access paid.\n\n📊 Equifax (0–700 scale)\nScore >420 = Excellent. Used by Capital One, Vanquis, some Santander products. Free via ClearScore (app/website — fully free).\n\n📊 TransUnion (0–710 scale)\nScore >628 = Excellent. Used by HSBC credit cards, T-Mobile, many credit cards. Free via Credit Karma (app — fully free).\n\nCreditEngine uses the Experian 0–999 scale. Your score of ${sc}/999 = ${bd}.\n\nTip: check all three — they can differ significantly as not all lenders report to all CRAs. You're entitled to free statutory reports from all three.`;
  }

  // ── Employment ─────────────────────────────────────────────────────────────
  if (/employ|job|work|self.employ|contractor|freelan|part.time|unemploy|retire|paye|income.*type/.test(q)) {
    const empMap = {
      "employed": `Full-time PAYE employment adds the maximum +100 points. Lenders see it as the most stable income — direct payslips are accepted immediately.`,
      "contractor": `Contractor status scores +80 points. Lenders treat it like employment if you can show a current contract and 3+ months of bank statements.`,
      "self-employed": `Self-employed adds +50 points. Lenders want 2–3 years of SA302 tax returns or certified accounts from a registered accountant. Income variability is the key concern.`,
      "part-time": `Part-time employment adds +30 points. Lenders will look closely at actual take-home income in the affordability assessment.`,
      "retired": `Retired adds +60 points. Pension income is viewed as stable and predictable — similar to employment in most affordability models.`,
      "unemployed": `Unemployed status subtracts 150 points. Most mainstream lenders won't approve credit while unemployed. Specialist lenders may consider benefits income with a guarantor.`
    };
    return `Employment impact on your score:\n\n${empMap[emp] || `Employment status (${emp}) is a key scoring factor.`}\n\nYour current status: **${emp}** — contributing ${emp==="unemployed"?"-150":emp==="employed"?"+100":"+30 to +80"} points to your score of ${sc}/999.`;
  }

  // ── Credit cards & utilisation ─────────────────────────────────────────────
  if (/credit.card|utilisation|utilization|revolving|balance|limit|card.*use|spending|credit.*limit/.test(q)) {
    return `Credit card management and your UK score:\n\n✓ Keep utilisation below 30% of your limit at all times\n  (e.g. if limit = £2,000, keep balance under £600)\n✓ 1 card used responsibly = best score impact\n✓ 2 cards = slightly lower\n✗ 3+ cards = negative (-40 points)\n✓ Paying the full balance monthly prevents interest building up your DTI\n✓ CRAs see your balance monthly — pay down before your statement date for best impact\n\n📌 Pro tip: Don't close old credit cards — the length of credit history and available credit limit both help your score. Just cut them up if you don't want to use them.`;
  }

  // ── Electoral roll ─────────────────────────────────────────────────────────
  if (/electoral|register|roll|vote|gov.*uk|address.*register|register.*address/.test(q)) {
    return `Electoral Roll registration is the single fastest way to improve your UK credit score:\n\n✓ Confirms your identity and address to lenders\n✓ Adds instant credibility to your credit file\n✓ Can improve score by 50–100 points within 2–4 weeks\n✓ Completely free at gov.uk/register-to-vote (takes 5 minutes)\n\nEven if you're not going to vote, register for credit purposes. Lenders do not see your voting preferences — they only see that you're registered at an address.\n\nIf you're renting or move frequently, re-register at each new address immediately — lenders check that address history matches your credit file.`;
  }

  // ── Income & affordability ─────────────────────────────────────────────────
  if (/income|afford|salary|earn|wage|dti|debt.*to.*income|ratio|payslip/.test(q)) {
    const maxLoan = income ? Math.round(income * 4.5) : null;
    return `Income and affordability in UK lending:\n\nYour income: **${inc}/yr**${maxLoan ? ` → maximum mortgage estimate: ~£${maxLoan.toLocaleString("en-GB")} (4.5× income)` : ""}\n\nTwo key ratios lenders check:\n\n📊 Debt-to-Income (DTI)\n• Under 35% = healthy\n• 35–50% = moderate risk, some lenders decline\n• Over 70% = critical — most lenders refuse\n\n📊 Loan-to-Income (LTI)\n• Under 0.5× income = very low risk\n• 1–2× income = acceptable\n• Over 4× income = most lenders refuse\n\nThe FCA's CONC Sourcebook requires all lenders to run affordability checks — even with an excellent score, high debt can cause refusal.`;
  }

  // ── Loan history & applications ────────────────────────────────────────────
  if (/my.*loan|loan.*history|application.*history|past.*loan|previous.*loan|how.*many.*loan/.test(q)) {
    if (loanCount===0) return `You have no loan applications on record with CreditEngine. Use the **Loan Calculator** tab to simulate whether a loan would be approved — it doesn't submit a real application or affect your score.`;
    return `Your loan history: **${loanCount}** application(s)\n✓ Approved: ${approved}\n✗ Rejected: ${rejected}\n${loanCount-approved-rejected>0 ? `⏳ Pending/Review: ${loanCount-approved-rejected}` : ""}\n\n${rejected>0?"Note: rejected applications don't directly reduce your score, but each application leaves a hard search on your file for 12 months. Space out future applications by at least 3 months.":"Good record — no rejections on file."}`;
  }

  // ── Portfolio assistant (for manager) ─────────────────────────────────────
  if (/portfolio|risk|fca|compliance|lend|underwrite|assess|report|analytic/.test(q)) {
    return `Portfolio & FCA guidance:\n\n📋 FCA CONC Sourcebook key requirements:\n• Affordability assessment mandatory before any credit approval\n• Lenders must document rejection reasons for audit trail\n• Treating Customers Fairly (TCF) — products must be appropriate\n• GDPR Article 22 — customers have right to explanation of automated decisions\n\n📊 Portfolio risk signals to watch:\n• DTI > 50% = elevated default risk\n• Score < 600 = high-risk segment — monitor closely\n• 3+ missed payments = near-default — consider proactive outreach\n• Rejection rate > 40% = may indicate targeting wrong segments\n\nUse the Analytics tab for live portfolio metrics (score bands, approval rates, high-risk customers).`;
  }

  // ── Score not computed ─────────────────────────────────────────────────────
  if (!sc && /score|credit|rating/.test(q)) {
    return `Your credit score hasn't been computed yet. It's calculated when a loan application is first scored via the RabbitMQ pipeline.\n\nTo get your score:\n1. Go to the **Loan Calculator** tab\n2. Enter any loan type and amount (this is a simulation only — no real application submitted)\n3. Click "Check Eligibility" — your score will be computed and displayed immediately`;
  }

  // ── Generic questions GWEN can answer intelligently ───────────────────────
  if (/how.*work|explain|what.*mean|tell.*me|describe|understand/.test(q)) {
    return `Happy to explain! To give you the most relevant answer, could you be a bit more specific?\n\nFor example:\n• "How does my credit score work?"\n• "Explain the loan approval process"\n• "What does debt-to-income mean?"\n• "How do missed payments affect my score?"\n\nOr try: "how can I improve my score?" for personalised tips based on your profile (${sc}/999 — ${bd}).`;
  }

  // ── Thanks ─────────────────────────────────────────────────────────────────
  if (/thank|thanks|great|helpful|perfect|awesome|brilliant|good|nice|wonderful/.test(q))
    return `You're welcome, ${fn}! Is there anything else I can help with — score improvement tips, loan eligibility, UK credit agencies, or anything else?`;

  // ── Smart catch-all — always helpful, never dead-end ─────────────────────
  const hasSc = sc>0;
  return `I heard: "${msg}" — let me give you what I know based on your profile:\n\n${hasSc
    ? `📊 Your score: **${sc}/999** (${bd}) — ${sc>=750?"excellent, most lenders would approve you":sc>=600?"fair, mainstream lenders likely OK":"below threshold, specialist lenders may help"}`
    : "📊 Your score hasn't been computed yet — run a loan simulation to trigger it"}\n\n💡 Employment: ${emp} → ${emp==="employed"?"+100 pts":emp==="unemployed"?"-150 pts":"moderate impact"}\n💡 Income: ${inc}\n\nMost common questions:\n• "How can I improve my score?" — personalised tips\n• "Will I get approved for a car loan?" — eligibility check\n• "What does my score mean?" — full explanation\n• "How do CCJs affect me?" — payment history impact\n• "What is Experian/Equifax?" — UK credit agencies explained\n\nWhat would you like to know?`;
}
