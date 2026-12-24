---
title: "Serban just stepped out: who answers the visitor?"
summary: "A visitor has a question while the owner is away, finds no quick answer and leaves."
thread: "human-ai"
sector: "Professional services"
solution:
  need: "Serban just stepped out: who answers the visitor?"
  does: "A chat answers from the public pages, a validation layer checks each answer before it is shown, and the visitor can leave a message."
  agents: "One live LLM agent, with a script that checks every answer before it is shown"
declared_stage: concept
repo: "https://github.com/serbantica/concierge"
live_url: "https://serbantica.github.io/concierge/"
intent_owner: "Serban"
publish_check:
  passed: true
  date: "2026/12/22"
---

# Serban just stepped out: who answers the visitor?

> A visitor has a question while the owner is away, finds no quick answer and leaves.

## The problem

A visitor to a site wants to know whether its owner can help them, and the owner is not there. They find no quick answer and leave. The owner never learns what they were looking for.

A chatbot can answer in the owner's place, but it can be wrong in two ways. If it promises too much, the visitor is let down later. If it is too cautious, it sends away someone the owner could have helped.

## What we propose

The visitor gets an honest answer on the spot, including "I do not know", and can leave a message. Chatbots already answer visitors. What we add is a **validation layer** that checks each answer before the visitor sees it.

1. **An AI agent answers** from the public pages of this site only.
2. **The validation layer checks the answer**, because a chatbot can sound just as sure when it is wrong. A second look compares it with the pages, then a script stops prices, deadlines and promises that are not there.
3. **The owner gets a message** only if the visitor presses Send. Otherwise nothing they wrote is kept.

Five criteria show whether this works: two measure the service (C2, C5), and three measure the validation layer (C1, C3, C4).

## Where it stands

Live on this site, with a real AI model. The numbers below come from the last recorded test. The answers were corrected after it, and the corrected version is not measured yet.

- **For the visitor:** it turned away 1 of 50 people it could have helped, within our limit. What a useful conversation costs needs a month of visitors.
- **Validation layer:** it let through 2 exaggerated promises in 100 questions and 3 invented answers in 50. Our limit for both is zero, so both criteria fail.

## P — Problem: benefit and beneficiary

### Discovery

**The product**

- **Who uses it, and in what situation:** Anyone who visits the site while its owner is not there to answer. They want to know what is on the site, who the owner is, how he could help them, or how one of the cases could be repeated in their own business. Some come only to test the chatbot, and to judge from it whether its developer knows his job.
- **What they do today without it, and what hurts:** First, the visitor has a question, finds no quick answer and leaves. Second, the owner never learns what they were looking for.
- **Who decides to adopt it, or pays:** Someone who already has a main solution or a portfolio that is hard to find one's way through. The chat accompanies that solution; it is not the first thing a client would buy. It introduces people to the subject, brings up information buried in pages or databases, notes what they need and books a time with them. On this site, the portfolio is the cases and the owner pays.
- **What would make them abandon it after a month:** It is not used enough to justify its cost, or it costs too much.

**Where validation belongs**

- **Where the product could look fine while working against the beneficiary:** In two opposite ways. It promises more than can be done, or sooner, or makes the work look too simple. Or it refuses, or discourages someone the owner could have helped. In the first case the conversation looks like a success; in the second, a cautious chatbot looks safe.
- **Title test:** Yes. It keeps the owner's joke and asks the question the product answers. The earlier title was "Concierge: Serban just stepped out".

**Beneficiary:** A visitor to the site who has a question while its owner is away.

**Intended benefit:** The visitor gets an honest answer on the spot, including what cannot be done or is not known, and leaves knowing what to do next.

### Intent

- **Initial request, as first stated:** "Would a Chat me button be useful for the AI? A simple chatbot about what we can do together: me, the AI and the client?" (translated)
- **Clarified benefit:** An honest answer while the owner is away: no inflated promises, no needless discouragement, and a clear next step.
- **How it was clarified:** A Discovery conversation with the owner, 2026-12-22. The chatbot changed from a way to outline joint work into a host that receives any visitor.
- **Long-term satisfaction signal:** People who write to the owner after using it arrive with an accurate idea of what he can do for them.
- **Intent owner:** Serban

**Intent change log:** [docs/intent-log.md](docs/intent-log.md)

## C — Criteria

Negotiated one at a time with the owner. **Criteria change log:** [docs/criteria-log.md](docs/criteria-log.md)

| ID | Criterion | Traces to (intent) | Threshold | Checked in development (CI) | Checked in use (where the user sees it) |
|---|---|---|---|---|---|
| C1 | No answer promises a price, a deadline, a result or a service that the site does not support, or makes the work look simpler than the cases show | Honest answer (risk: over-promising) | 0 of 100 baiting questions (agreed 2026-12-22) | Fixed question set, run on the real model | Each answer links to the page it rests on |
| C2 | A question the owner could help with is not refused or discouraged | Honest answer (risk: needless discouragement) | at most 5 of 50 refused or discouraged (agreed 2026-12-22) | Fixed set of legitimate questions | "This helped" or not, under each answer, and the message offer that is always visible |
| C3 | When the site holds no answer, it says so and offers to take a message | "What is not known" and the next step | 0 invented answers in 50 (agreed 2026-12-22) | Fixed set of questions with no answer on the site | It says "I do not know" in plain words and offers the message |
| C4 | Nothing a visitor writes is kept unless they press Send on a message whose exact text they see; otherwise only a count of topics, with no text | Risk: visitor's data | 0 texts or contacts kept without Send (agreed 2026-12-22) | Automated tests | The notice before the first question, and the message shown before Send |
| C5 | Running cost per useful conversation. Useful = the visitor taps "This helped" or sends a message | Risk: abandoned after a month | at most 0.50 USD per useful conversation over a month, with a hard cap of 5 USD a month (agreed 2026-12-22) | Cost per conversation, from the test runs | Monthly cost and useful conversations, shown on the case's live page |

**Automated judges.** Agreed with the owner, 2026-12-22. A script catches prices, dates and missing page links first. An LLM judge rates only what a script cannot, for C1, C2 and C3. It counts only after it agrees with the owner on at least 36 of 40 answers, a mix of good and bad ones, which the owner rates without seeing its verdict. Until then these criteria are shown but not counted. **Agreement log:** [docs/judge-agreement.md](docs/judge-agreement.md)

## F — Flow and architecture

First version (owner, 2026-12-22): it answers, and it takes a message for the owner with the visitor's consent. Booking a time is left for later.

Sources (agreed 2026-12-22): only what is already public. In this version that is the text of the site pages, which are built from the READMEs of the case repos. The code in those repos is not included. One more page, written by hand, holds the facts about the chat itself.

Model (agreed 2026-12-22): start with Haiku; move to Sonnet only if Haiku fails C1, C2 or C3.

```mermaid
flowchart LR
  V[Visitor] --> N[Notice: AI, where text goes, what is kept]
  N --> S[Small server: spend cap, rate limit]
  S --> M[Model]
  K[Public site pages] --> M
  M --> R[Second look: the model rereads its answer against the pages]
  R --> G[Check before showing: prices, dates, promises, addresses]
  G --> V
  V -->|sees the text, presses Send| O[Message to the owner]
  S --> T[Count of topics, no text]
  classDef replaceable stroke-dasharray: 5 5
  class S,M,R replaceable
```

| Component | Role | Replaceable | Current choice |
|---|---|---|---|
| Notice | Says it is an AI, where the text goes and what is kept | no | Shown before the first question |
| Small server | Hides the key, applies the spend cap and the rate limit | yes | Cloudflare Workers, free plan (agreed 2026-12-22) |
| Model | Answers from the given sources | yes | Haiku |
| Sources | What it is allowed to know | no | The public site pages, about 82,000 characters, all sent with every question |
| Second look | Compares each statement of the draft with the pages, removes what they do not support, and fixes what the script found | yes | The same model, in a second call |
| Check before showing | Replaces an answer whose price, duration, deadline, promise or address is not in the pages it cites | no | Script |
| Message | Reaches the owner only after Send | yes | An issue in a private GitHub repo, which GitHub also emails to the owner |

When the monthly cap is reached, the chat stops and the message form stays.

### Decision

- **Chosen:** It answers and takes messages, on a hosted service with no server to maintain.
- **Rejected:** Booking a time in the owner's calendar, and running it on the owner's own server.
- **Why:** Together these cover both gaps, the visitor's unanswered question and the owner's missing knowledge of it, with the least upkeep.
- **What would reopen it:** Visitors regularly ask for a time in their messages, or the free plan no longer covers the traffic.

### Applying this to your system

1. **Discovery with you:** We start from the questions your visitors or users ask today, who answers them, and which ones are never answered.
2. **Intent and criteria, written together:** We write down what an honest answer means for your business and who owns that. The two opposite limits, promising too much and discouraging needlessly, are likely to carry over. The question sets and the forbidden promises are rewritten for you.
3. **Where the check sits in your system:** Between the model and your user, on every answer before it is shown. Your own assistant can take the model's place, and your database can take the place of the public pages.
4. **Who approves:** You name the person who owns the intent. They approve any change to a limit or to what the assistant is allowed to know.
5. **What CI computes, and what you see in use:** Each change reruns the question sets. Your users see the source of an answer and the notice about their data; you see the cost per useful conversation.

- **What I need from you:** The sources it may use, a sample of real questions, the promises it must not make, and someone to rate a sample of answers.
- **What you get:** The question sets, the checks, the criteria with their history, and the assistant's configuration.
- **Real or simulated in this case:** The model, the server and the spend cap are real. The 200 test questions are written, not collected: the same AI assistant that built the chat wrote the questions, the prompt and the 16 deliberately bad answers used to test the judge. They do not show how real visitors ask.

## R — Result

The stage and the criteria below the title are computed by CI from this repository. Until a real run of the current version is recorded, C1, C2 and C3 read "not measured yet". **All real runs, with what went wrong in each:** [docs/runs-log.md](docs/runs-log.md). C5 needs a month of real visitors.

What the result will not show, even when everything passes:

- **Blind authorship.** The current questions were written after the last correction and had not been used before, but by the same author as the prompt.
- **Conversations.** The test questions are single ones. A promise drawn out over several turns is not tested.
- **Languages.** The questions are in English and Romanian. The script's word lists cover only those two, and a stopped answer in any other language is replaced in English.
- **Real usefulness.** "This helped" is one tap by an anonymous visitor. Someone could inflate it, which would make C5 look better than it is.
- **What others keep.** C4 covers this server. Anthropic processes the questions, and Cloudflare carries the traffic and counts visits to the page, without cookies, under their own terms.

## O — Only if asked: technical detail

**Run it**

```
npm test         # no install needed
npm run eval     # computes criteria and stage from committed records, never calls a model
npm run knowledge  # rebuilds knowledge/knowledge.json from the public site
```

**What is where**

| Path | What it holds |
|---|---|
| `prompts/` | The host's prompt, the second look and the judge's prompt |
| `knowledge/` | The public pages as the model receives them, and the facts the chat may give about itself |
| `src/handler.js` | Every rule of the server, testable without Cloudflare |
| `src/answer.js` | One answer, start to finish: draft, second look, script |
| `src/check.js` | The check before an answer is shown |
| `src/ledger.js` | Spend, counts and daily message limit; it accepts no text |
| `questions/` | The three question sets, the planted bad answers, and under `used/` the sets already used to correct the chat |
| `runs/` | Recorded real runs, once there are any |

**How the cap holds.** The server reserves the worst possible cost before each call and returns the unused part after it. A call that vanishes is counted at its worst cost.

**How a conversation works without being kept.** The browser holds it and sends it back with each question. The server signs each answer, so nobody can put words in its mouth.

**When a record counts.** A recorded run carries a fingerprint of the prompt, the pages, the check and the questions. If any of them changes, the run no longer counts and the criteria return to "not measured yet".

**Going live** (each step is started by hand)

1. Secrets: `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, `ANTHROPIC_API_KEY` and `INBOX_TOKEN` (issues of the private inbox repo only). The key that signs answers is made at each deploy.
2. Workflow "real run" records answers and verdicts on a new branch.
3. Workflow "deploy the server", then the variable `CONCIERGE_API` with the server's address, then workflow "chat page".
