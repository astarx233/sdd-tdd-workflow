### **Step-by-Step Guide to Building this in n8n**

To make this work, n8n will act as the background listener, and GitHub will remain the primary user interface for your developers and designers.

#### **Phase 1: The Trigger & Routing (PR Launched)**

1. **The Trigger Node (GitHub):** Add a GitHub Trigger node in n8n. Set it to listen to the `Pull Request` event, specifically when a PR is `opened` or `labeled` in your product specs repository.
2. **The "Switch" Node (Checking the Tag):** Connect the trigger to a Switch node. Configure it to check the PR's labels.
* **Route A (Has 'designer' tag):** Proceeds to Phase 2.
* **Route B (No 'designer' tag):** Skips the design step and goes straight to dev notifications.



#### **Phase 2: Automated AI Review & Stakeholder Assignment**

*Assuming the PR went down Route A (designer tag present).*

1. **GitHub Node (Assign Reviewers):** Add a GitHub node to automatically assign specific GitHub users (your designer and dev leads) as reviewers on the PR.
2. **AI Automation (The AI Feedback):** * Add a GitHub node to fetch the PR files/diff (the actual content of the `prd_specs`).
* Pass this text into an **n8n Advanced AI Node** (using an OpenAI or Anthropic model).
* Give the AI a system prompt like: *"You are a senior product manager and tech lead. Review this PRD for edge cases, missing technical requirements, and clarity. Output your feedback as a markdown-formatted GitHub comment."*


3. **GitHub Node (Post AI Comment):** Have n8n take the AI's output and automatically post it as a comment on the PR.
* *Note: Now, developers and designers can read the AI's baseline review and add their own manual comments directly in GitHub.*



#### **Phase 3: The Human Step (Designers & Figma)**

This step happens **outside of n8n**, directly in GitHub.

* The designer reads the PR, does their work, and drops the Figma link and a brief into the PR comments or edits the PR body.
* n8n doesn't need to do anything here except wait for the ultimate approval.

#### **Phase 4: Approval & Project Group Notification**

Create a **second workflow** (or a separate trigger in the same workflow) in n8n to handle the approval stage.

1. **The Trigger Node (GitHub):** Listen for the `Pull Request` event, specifically when the action is `closed` and `merged` (or when an `approved` review is submitted).
2. **Communication Node (Slack/Teams):** Add a Slack or Microsoft Teams node.
* Configure it to send a message to your project channel: *"🚨 The PRD for [Feature Name] has been approved and includes design files! It is now ready for Development. @DevTeam, please review and upload the dev_specs with a DDL."*



#### **Phase 5: Dev Specs Phase**

This again happens in GitHub. The developers branch off the newly updated main specs, create their `dev_specs` (technical implementation plan) with a DDL (deadline), and launch a new PR, which can trigger a similar automation loop if you wish.
