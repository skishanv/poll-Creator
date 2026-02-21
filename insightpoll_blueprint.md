# InsightPoll — Intelligence Polling Platform Blueprint

## 1) Product Positioning

**Name (working):** InsightPoll  
**Tagline:** _Turn audience responses into real demographic intelligence._

### What makes this different
Most polling tools stop at totals (e.g., “65% chose option A”).  
InsightPoll adds **automatic metadata intelligence**, such as:

- “65% chose option A overall”
- “82% of females chose option B”
- “Users under 25 strongly prefer option B”

This transforms polling into decision intelligence.

---

## 2) Core Modules

## Module 1: Session & Poll Creator
Presenter creates a live polling session.

### Inputs
- Session title
- Poll questions (single choice, multi choice, scale, text)
- Metadata fields (toggle ON/OFF)

### Common metadata fields
- Age group
- Gender
- Profession
- Experience level
- Education level
- Custom field(s)

### Why it matters
The metadata schema powers downstream intelligence.

---

## Module 2: Audience Join System
Audience joins session by:
- QR code
- Short code
- Direct link

### Join flow
1. Enter session
2. Fill metadata (optional or required per presenter settings)
3. Start answering polls

### Example metadata values
- Age: 18–25 / 26–35 / 36–50 / 51+
- Gender: Male / Female / Other / Prefer not to say

---

## Module 3: Response Collection Engine
Captures answers in a structured format.

### Example event record
- user_id: `session123_user45`
- session_id: `session123`
- metadata:
  - age_group: `18–25`
  - gender: `Female`
- poll_id: `poll_09`
- answer: `System 2`
- timestamp: `2026-02-21T10:45:00Z`

### Requirements
- Low-latency writes
- Idempotency (prevent duplicate submissions)
- Event timestamps for trend analysis

---

## Module 4: Real-Time Intelligence Engine
This is the core differentiator.

### Basic analytics
- Total responses
- Option percentages
- Participation rate

### Advanced analytics (automatic)
- Preference by gender
- Preference by age group
- Preference by profession
- Preference by experience
- Side-by-side segment comparisons

### Example output
- System 1 overall: 65%
- Male preference: System 1 = 72%
- Female preference: System 2 = 68%
- Age 18–25: System 2 = 74%
- Age 35+: System 1 = 81%

### Processing pattern (simple)
1. Group by metadata segment
2. Count answers per option
3. Calculate segment percentages
4. Compare differences between segments

---

## Module 5: Automatic Insight Generator (AI Layer)
Converts analysis into plain-language insights.

### Example insights
1. Younger users prefer System 2 significantly more.
2. Experienced users prefer System 1 strongly.
3. Female users show an opposite preference compared to males.

### Insight rules (v1)
- Trigger when difference between groups exceeds threshold (e.g., 15%)
- Prioritize largest gaps
- Avoid redundant statements

### AI enhancement (v2)
- Summarize top 3 findings
- Recommend next poll question
- Detect contradictory or surprising patterns

---

## Module 6: Visualization Engine
Presenter dashboard displays intelligence visually.

### Visuals
- Pie chart (overall)
- Bar chart (by gender)
- Bar chart (by age)
- Bar chart (by profession)
- Heatmap (segment vs option)

### Heatmap example
| Segment | System 1 | System 2 |
|---|---:|---:|
| Male | 72% | 28% |
| Female | 32% | 68% |

---

## Module 7: Cross-Poll Intelligence Engine
Tracks patterns across sessions and time.

### Example
Across 50 sessions:
- Users under 25 prefer modern tools by 63%

### Value
- Education outcomes analysis
- Product research intelligence
- Corporate strategy and decision support

---

## Module 8: Intelligence Report Generator
One-click export to shareable report.

### PDF report includes
- Poll summary
- Demographic breakdowns
- AI-generated insights
- Charts and heatmaps
- Key recommendations

---

## 3) Database Design (Simple & Scalable)

## Core tables

### sessions
- session_id (PK)
- title
- created_by
- created_at
- status

### users
- user_id (PK)
- session_id (FK)
- age_group
- gender
- profession
- experience_level
- education_level

### polls
- poll_id (PK)
- session_id (FK)
- question
- poll_type
- created_at

### poll_options
- option_id (PK)
- poll_id (FK)
- option_text
- sort_order

### responses
- response_id (PK)
- user_id (FK)
- poll_id (FK)
- option_id (nullable for text polls)
- answer_text (nullable)
- submitted_at

### derived_insights
- insight_id (PK)
- session_id (FK)
- poll_id (FK)
- insight_text
- confidence_score
- generated_at

---

## 4) Intelligence Logic (Non-Programmer Friendly)

For each poll:
1. Count total votes per option
2. Split votes by each metadata group (gender, age, etc.)
3. Convert counts into percentages
4. Compare group percentages
5. If difference is meaningful, generate insight text

### Example
- 100 total votes
- 50 female votes, 50 male votes
- 34 females chose System 2 (68%)
- 14 males chose System 2 (28%)
- Difference = 40%
- Insight: “Female participants are much more likely to prefer System 2 than male participants.”

---

## 5) MVP Build Plan (Step-by-Step)

### Phase 1 (Weeks 1–2): Core Polling
- Create sessions
- Join with code/QR/link
- Answer polls live
- Show overall chart

### Phase 2 (Weeks 3–4): Metadata Intelligence
- Enable metadata collection
- Compute segment breakdowns
- Add demographic charts

### Phase 3 (Weeks 5–6): Insight Automation
- Build rule-based insight generator
- Add “Top Insights” panel
- Export PDF report

### Phase 4 (Weeks 7–8): Cross-Session Intelligence
- Store historical patterns
- Add trend dashboard
- Add organization-level reporting

---

## 6) Suggested Technical Stack

### Frontend
- React + TypeScript
- Chart library: Recharts or ECharts

### Backend
- Node.js (NestJS or Express)
- Real-time transport: WebSocket / Socket.IO

### Data
- PostgreSQL for transactional data
- Redis for real-time counters/cache

### AI/Insights
- Rule engine (v1)
- Optional LLM summarization (v2)

### Deployment
- Docker
- Cloud: AWS/GCP/Azure
- CI/CD via GitHub Actions

---

## 7) Competitive Advantage vs Mentimeter / Slido / Kahoot

- **Beyond totals:** automatic subgroup intelligence
- **Decision-ready outputs:** plain-language insights
- **Cross-session memory:** recurring pattern detection
- **Business reporting:** exportable intelligence reports

This positions InsightPoll as an **intelligence platform**, not just a polling platform.

---

## 8) Success Metrics

- Session creation to first response time
- Response completion rate
- % of sessions using metadata
- # of insights generated per session
- Report export rate
- Presenter retention over 30/90 days

---

## 9) Future Expansion Ideas

- Predictive insights (forecast likely outcomes)
- Auto-generated follow-up questions
- Segment recommendation engine (“ask this to under-25 users”)
- CRM / LMS integrations
- Multi-language AI insight narration

