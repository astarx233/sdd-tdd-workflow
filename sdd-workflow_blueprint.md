# PRD to SDD Workflow Blueprint (n8n + GitHub)

This document outlines a clear vision for an automated workflow that uses GitHub Pull Requests (PRs) to manage **Product Requirements Documents (PRD)** and **Software Design Documents (SDD)**, orchestrated by n8n.

## Is the "AI Advice on PRD" step necessary?

**Short Answer:** It is not strictly mandatory, but it represents a **massive quality-of-life improvement** and saves valuable human time. 

**Why you should keep it:**
1. **First Line of Defense:** The AI acts as a "Linting" tool for documents. before a Designer or Dev spends 20 minutes reading the PRD, the AI can check if core sections are missing (e.g., Acceptance Criteria, Edge Cases, Error States, Analytics requirements).
2. **Standardization:** It ensures everyone writing PRDs follows the same standard format and rules.
3. **Reduced Friction:** If the AI catches logical gaps early, it avoids back-and-forth arguments between Devs and the Product owner.

**Recommendation:** Start with a simple AI prompt (e.g., *"Read this PRD and check if it has clear acceptance criteria and covers edge cases. If not, suggest what's missing."*). Once it proves useful, refine the prompt.

---

## The Workflow Blueprint

Here is the step-by-step vision for how this process flows from a PRD idea to developers writing technical specs (DDL/SDD).

```mermaid
flowchart TD
    %% Phase 1
    subgraph PRD Creation
        A[PM / Owner creates PR updating 'prd_specs.md'] --> B(n8n: GitHub Trigger on PR Opened/Edited)
    end

    %% Phase 2
    subgraph Automated & Human Review
        B --> C{Read PR Labels}
        
        C -->|Label: 'designer' or 'dev'| D[n8n: Send to AI Tools for Review]
        
        D --> E[n8n: HTTP Request to OpenAI/DeepSeek]
        E --> F[n8n: Post AI Feedback as GitHub PR Comments]
        
        C -->|Label: 'designer'| G[n8n: Notify Designer & Dev on Slack/Teams]
        
        F --> H[Human Review Phase]
        G --> H
        
        H -.->|Reviewer: Designer| I[Designer leaves feedback & uploads Figma brief link]
        H -.->|Reviewer: Dev| J[Dev leaves technical feasibility feedback]
    end

    %% Phase 3
    subgraph Approval & Handoff
        I & J --> K{PR Approved & Merged?}
        
        K -->|Yes| L(n8n: GitHub Trigger - PR Merged)
        L --> M[n8n: Notify Project Group: 'PRD Approved, Ready for Dev']
    end

    %% Phase 4
    subgraph SDD / Dev Spec Phase
        M --> N[Devs create new PR for 'dev_specs.md' & DDLs]
        N --> O[Peer Review & Architecture Approval]
        O --> P[Start Coding!]
    end
```

## Step-by-Step Breakdown for n8n

### Phase 1: PR Creation & Automated AI Review
1. **GitHub Trigger Node:** Listens for `Pull Request` events (Action: `opened` or `synchronize`).
2. **Condition / Switch Node:** Checks if the PR modifies files in the `/product_specs/` folder.
3. **HTTP Request Node (Fetch PR Diff):** Fetches the actual text changes made in the PR.
4. **AI HTTP Request Node (OpenAI / DeepSeek):** Sends the PR diff to an LLM with a prompt like:
   > *"You are an expert technical product manager. Review the following PRD additions. Are the acceptance criteria testable? Are error cases defined? Provide brief feedback."*
5. **GitHub Node (Create Review Comment):** Takes the LLM's response and posts it on the PR so the author can immediately see what to fix.

### Phase 2: Human Review Loop
1. **Switch Node (Tag Checking):** Checks if the PR has labels like `designer` or `dev_review`.
2. **Notification Nodes (Slack/Teams/Email):** If the `designer` tag is found, ping the Designer and Dev assigned to the project.
3. **Manual Action:** The Designer reads the PRD (improved by the AI's prior feedback), creates designs, and posts a comment with the **Figma link**. The Dev reads it to understand the scope and technical feasibility.

### Phase 3: Handoff to Development (SDD)
1. **GitHub Trigger Node (PR Merged event):** Listens for when the PRD PR is officially approved and merged into `main`.
2. **Notification Node:** Announces in the team channel: *"New Product Specs approved! Devs, please begin technical planning (SDD)."*
3. **Next Steps:** The Developer opens a *new* PR containing the SDD (Software Design Document). This file includes API contracts, architecture blueprints, and the DDL (Database schema changes) based on the approved PRD.

## Why this approach clears up the confusion:
- It **separates the stages**: PRD approval comes *first*. Dev specs (SDD & DDL) come *second*.
- It **defers human effort**: The AI handles the "dumb" checks (formatting, missing sections) before pinging busy designers and developers. 
- It maintains **GitHub as the Single Source of Truth**: All conversations, AI suggestions, and Figma links live in the PR comments!
