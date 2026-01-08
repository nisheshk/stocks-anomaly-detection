# Stock Trading Anomaly Detection System

## 1. System Architecture: The Intelligence Loop

The system follows a **"detect-and-verify"** pattern. High-volume data flows through the Spark Streaming engine, which acts as a filter. Only "suspect" events are escalated to the Databricks Mosaic AI Agent for reasoning.

### Tech Stack

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Frontend** | Next.js (React) + WebSockets | Real-time dashboard |
| **Backend** | FastAPI | JWT-protected order entry and AI orchestration |
| **Stream Processing** | Databricks Spark Streaming | Handles 20k orders/sec |
| **AI Layer** | Databricks Mosaic AI Agent | RAG + Tool Calling |
| **Database** | Neon PostgreSQL | Application state & hot data |
| **Data Lake** | Delta Lake | Audit logs & historical context |

## 2. Anomaly Detection Specification

### Anomaly Types

| Anomaly Type | Logic (Spark Streaming) | Data Source |
|--------------|-------------------------|-------------|
| **1. Fat-Finger** | Flags orders where quantity or total is > 5σ (standard deviations) from the user's 30-day mean | Historical Order History (Delta) |
| **2. Impossible Travel** | Flags if the current IP's geoloc is > 500 km from the last successful login location within < 10 minutes | Session Logs (Neon) |
| **3. Stateful Balance** | Flags if the current order value exceeds the "Cached Balance" held in Spark memory | Live Wallet Stream (Event Hub) |

### The Mathematical Trigger (Z-Score)

To identify the "Fat-Finger" trades without hard-coding limits, Spark calculates the Z-score for every incoming order:

```math
z = \frac{x - \mu}{\sigma}
```

**Where:**
- `x` is the current order amount
- `μ` is the rolling average of the user's past 100 orders
- `σ` is the standard deviation

**Trigger:** If `z > 3`, the order is set to `PENDING_AI_REVIEW`.

## 3. The AI Agent: Autonomous vs. HIP

When an anomaly is detected, Spark sinks the order to the `pending_reviews` table in Neon and triggers the Mosaic AI Agent via a FastAPI webhook.

### Agent Reasoning Process

The agent uses Tool Calling to decide if the anomaly is a valid trade or an error:

1. **Context Retrieval**: It queries Delta Lake for the user's historical behavior
2. **Market News Check**: It uses a Search Tool to see if there is high volatility or news for that specific instrument (e.g., "Apple earnings release")

### Verdict Decision

| Decision Type | Condition | Action |
|---------------|-----------|--------|
| **Autonomous Clear** | If news justifies the spike | Updates status to `APPROVED` and allows the order to fill |
| **Autonomous Block** | If "Impossible Travel" check is confirmed (two IPs active simultaneously) | Blocks the order and freezes the account |
| **HIP (Human-in-the-Loop)** | If the agent's confidence is < 85% | Flags the order on the Dashboard for manual approval |

## 4. Real-Time Dashboard Specification

The dashboard is built with Next.js and connects to a FastAPI WebSocket to show data without a page refresh.

### Dashboard Components

- **Live Order Ticker**: A scrolling list of all processed orders
- **Anomaly Alert Center**: A high-visibility sidebar showing flagged orders
- **Agent Reasoning Feed**: A console window showing the AI's "thought process" (e.g., "Checking news for AAPL... News found... Clearing Fat-Finger flag")
- **Stat Cards**: Total Volume (20k/sec), Active Anomalies, and AI Decision Accuracy %

## 5. Execution Roadmap

| Phase | Focus | Tasks |
|-------|-------|-------|
| **Phase 1 (Security)** | Authentication | Set up FastAPI + JWT. Ensure every order request from Next.js carries a signed token |
| **Phase 2 (Streaming)** | Data Processing | Write the Spark Streaming job to calculate rolling means and flag the 3 anomalies |
| **Phase 3 (AI)** | Intelligence Layer | Deploy the Mosaic AI Agent. Define the "Verdict" function that updates the Neon DB status |
| **Phase 4 (Dashboard)** | User Interface | Build the Next.js UI. Connect it to the Neon orders table and a WebSocket for live alerts |

## References

- **Authentication**: [Neon Auth Documentation](https://neon.com/docs/auth/overview)