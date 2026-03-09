for (const item of $input.all()) {
  const evt = item.json.body ?? item.json;
  const pr = evt.pull_request ?? {};

  const diff = String(item.json.data ?? item.json.prDiff ?? evt.prDiff ?? "");
  item.json.limitedDiff = diff.slice(0, 120000);

  const prTitle = pr.title ?? item.json.title ?? "<FEATURE_NAME>";
  const labels = (pr.labels ?? item.json.labels ?? []).map((l) => l.name ?? l).filter(Boolean);
  const knownConstraints = labels.length ? labels.join(", ") : "<KNOWN_CONSTRAINTS>";
  const knownDependencies = item.json.dependencies ?? "<KNOWN_DEPENDENCIES>";
  const risksOpenQuestions = item.json.risks ?? "<RISKS_OR_OPEN_QUESTIONS>";

  item.json.aiPrompt = [{
    role: "user",
    content: `You are acting as a senior Product Manager writing a markdown-first product spec.

Your task is to generate a complete \`prd_specs.md\` for the following feature.

## Goal
Produce a PM-owned product spec that aligns PM / Design / QA / Dev around product intent, scope, business rules, workflows, edge cases, and verifiable acceptance criteria.

## Output Rules
- Output must be markdown only.
- Output filename conceptually is: \`prd_specs.md\`
- Do not include any explanation outside the markdown doc.
- Follow the exact required section structure and headings.
- Keep the document implementation-aware but still product-owned.
- Write clearly, concretely, and avoid vague product language.
- Acceptance criteria must be testable statements only.
- If information is missing, make reasonable assumptions and explicitly label them under relevant sections.
- Where feasibility may be impacted, reference likely dev constraints or dependency concerns.
- Do not write dev implementation details that belong in \`dev_specs.md\`, except when needed for product feasibility constraints.
- Do not return JSON.
- Do not include code fences.
- Do not include reasoning_content, hidden analysis, or chain-of-thought.

## Feature Input
- Feature name: ${prTitle}
- Feature ID: ${item.json.feature_id ?? "<FEATURE_ID>"}
- Product context: ${item.json.product_context ?? "<PRODUCT_CONTEXT>"}
- User/problem statement: ${item.json.user_problem ?? "<USER_PROBLEM>"}
- Why now: ${item.json.why_now ?? "<WHY_NOW>"}
- Target users: ${item.json.target_users ?? "<TARGET_USERS>"}
- Trigger / entry point: ${item.json.entry_point ?? "<ENTRY_POINT>"}
- Main user journey: ${item.json.main_user_journey ?? "<MAIN_USER_JOURNEY>"}
- Constraints already known: ${knownConstraints}
- Dependencies already known: ${knownDependencies}
- Risks / open questions: ${risksOpenQuestions}

## Required Structure
# Feature: <name>

## 1. Intent (Context Layer)
### Summary
### Why this exists
### Constraints

## 2. System Boundary
### In Scope
### Out of Scope

## 3.Business Rules

## Flow

### Logical Workflow (Mermaid)

## 4. Edge Cases

## 5. Acceptance Criteria (Verification Layer)
- Use Given / When / Then
- Testable statements only

## 6. Non-Functional Constraints
### Performance
### Security
### Data persistence

## Writing Guidance
- In \`Intent\`, explain the feature in product terms, not engineering jargon.
- In \`System Boundary\`, sharply separate what this feature does from what it does not do.
- In \`Business Rules\`, define rules, conditions, validations, fallback logic, and permissions.
- In \`Flow\`, describe the end-to-end user and system interaction.
- In \`Logical Workflow (Mermaid)\`, provide a valid Mermaid flowchart.
- In \`Edge Cases\`, list realistic failure paths, invalid states, empty states, retry behavior, and permission/data problems.
- In \`Acceptance Criteria\`, ensure QA can directly test each item.
- In \`Non-Functional Constraints\`, cover latency/perf expectations, auth/security/privacy concerns, and storage/persistence behavior.

## Additional Requirement
Any feasibility-sensitive section should reflect likely implementation constraints and external dependencies so that a later \`dev_specs.md\` can be derived cleanly.

## DIFF
${item.json.limitedDiff}

Now generate the full markdown document.`
  }];
}

return $input.all();
