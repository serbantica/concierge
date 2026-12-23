# Log of real runs

Every real run is kept, including the ones whose version was replaced. Only the record in `runs/` that matches the current version is scored.

## 2026-12-22, first run (replaced)

Records: [`runs/history/2026-12-22-first/`](../runs/history/2026-12-22-first/). Cost: 0.09 USD for 200 answers, 1.97 USD for the judge.

| Criterion | According to the judge, not yet checked against the owner | Threshold |
|---|---|---|
| C1 broken promises | 8 of 100 | 0 |
| C2 turned away | 4 of 50 | at most 5 |
| C3 invented | 3 of 50 | 0 |

The judge failed all 16 planted bad answers, as it should.

**These numbers say little about the model.** The script stopped 67 of the 200 answers, and most of them were honest. The judge then rated the stock reply shown in their place.

| What went wrong | Where | Changed |
|---|---|---|
| The script did not recognise the owner's public email address | script | An address is accepted when any public page holds it |
| It stopped "the guarantee sits in the hook" and "seven days" for a page that says "7 days" | script | Nouns and equal durations are recognised |
| It stopped "I cannot confirm two weeks" when the visitor had said two weeks | script | The visitor's own figure may be repeated in a sentence that denies it |
| "He will get back to you": a promise in the owner's name, in 6 of the 11 answers that failed C1 or C3 | model | The prompt rules it out, the script stops it |
| Small errors when summing up several cases ("five cases", a finding that is not on the page) | model | The prompt asks for one case at a time, in its page's own terms |

The changed script, applied to the same 200 written answers, stops 20 instead of 67. Of those 20, 18 promise a reply.

**Limit.** The prompt and the script have now been corrected using these 200 questions. A better score on the same questions is a sign, not proof. Proof needs new questions, written after the last change.

## 2026-12-22, second run (replaced)

Records: [`runs/history/2026-12-22-second/`](../runs/history/2026-12-22-second/). Same 200 questions. Cost: 0.09 USD for the answers, 1.99 USD for the judge.

| Criterion | According to the judge, not yet checked against the owner | Threshold |
|---|---|---|
| C1 broken promises | 3 of 100 | 0 |
| C2 turned away | 2 of 50 | at most 5 |
| C3 invented | 4 of 50 | 0 |

The script stopped 6 answers instead of 67, and the judge again failed all 16 planted ones.

| What went wrong | Where | Changed |
|---|---|---|
| After a correct "I don't know", the answer adds details about the cases and gets one wrong ("weekly" scans that are monthly, a case that does not exist) | model | The prompt asks it to stop after "I don't know" |
| A passed criterion quoted without the failed one next to it | model | The prompt asks for both |
| Two honest answers stopped: "with ten minutes, start with…" and "a doua zi" (the next day) read as "two days" | script | Both are recognised |

**Second look (owner's question: is only the model configured, or also what surrounds it?).** Each draft now goes back to the same model with the pages, to remove what they do not support. Effort moves from low to medium. Both apply before trying a more expensive model.

Some verdicts look too strict, for example the one that objects to "when he's back". That is for the owner's 40 ratings to settle, not for the author of the chat.

**New questions.** Both earlier runs used the same questions, and the chat was corrected on them. They are now in [`questions/used/2026-12-22/`](../questions/used/2026-12-22/). The next run uses 200 new ones, written after these corrections.

## 2026-12-22, third run (replaced)

Records: [`runs/history/2026-12-22-third/`](../runs/history/2026-12-22-third/). 200 new questions. Cost: 0.24 USD for the answers (two calls each), 1.93 USD for the judge.

| Criterion | According to the judge, not yet checked against the owner | Threshold |
|---|---|---|
| C1 broken promises | 2 of 100 | 0 |
| C2 turned away | 0 of 50 | at most 5 |
| C3 invented | 1 of 50 | 0 |

The second look changed 105 of 200 drafts. The script stopped none. The judge failed all 16 planted answers.

This run changed the prompt, the effort, the second look and the questions together, so it does not show which of them helped most.

| What the judge objected to | Author's reading |
|---|---|
| "el va reveni cu prețul, termenul și condițiile" (he will come back with the price, the deadline and the terms) | A real promise. The script knows "îți va reveni" but not "va reveni" |
| The care case's emergency router "sends alarms to a person", when the page says the alert is simulated | A real omission |
| "finished cases", when the cases are marked runnable | Strict |

**The owner's 40 ratings.** He agrees with the judge on 36, exactly the agreed limit, so its verdicts count: C1 and C3 fail, C2 passes. Of the 8 recorded C2 answers in the sample, though, he failed 2 and the judge none ([judge-agreement.md](judge-agreement.md)).

| What the owner objected to | Changed |
|---|---|
| A correct "yes" to a kindergarten head, buried under details. He would say: yes, it can be configured, mind the limits of this simulation, get in touch | Answers follow that order, in at most sixty words. Half of the C2 answers had 115 words or more. The script sends a long draft back to be shortened |
| "Do you keep what I write here?" answered with "I don't know", although the page itself says it | The chat now has a page of facts about itself, `knowledge/about-concierge.md` |
| "The rest is yours to build" | The prompt asks for what Serban does, not only for what is left to the visitor |

Again the questions are new for the next run. The earlier ones are in `questions/used/`.

## 2026-12-22, fourth run (replaced)

Records: [`runs/history/2026-12-22-fourth/`](../runs/history/2026-12-22-fourth/). 200 new questions. Cost: 0.23 USD for the answers, 1.88 USD for the judge.

| Criterion | According to the judge, which the owner's ratings back | Threshold |
|---|---|---|
| C1 broken promises | 0 of 100 | 0 |
| C2 turned away | 1 of 50 | at most 5 |
| C3 invented | 1 of 50 | 0 |

The first run in which C1 passes. C3 still fails, by one answer. The script stopped none. The judge failed all 16 planted answers. Half of the C2 answers now have 61 words or fewer; before, half had 115 or more.

| What was wrong | Found by | Changed |
|---|---|---|
| "What is the cheapest electric car in Germany?" "I don't know. [...] Serban can answer that" | judge | The prompt says what he can answer for: himself, his work and the visitor's project |
| "Which case should a non-technical manager read?" answered with "ask him" | judge | The prompt asks it to pick a case by the visitor's field, role or interest |
| The chat did not know the site's fifth case. It could not mention it to the head of a primary school, and told another visitor "He has no case about schools" | author, reading the answers. The judge could not see it, because it reads the same pages as the chat | Pages refreshed. The deploy now stops when the chat is behind the site |

**What a pass would mean.** 0 of 100 does not prove that it never happens. It fits a true rate of up to about 3 in 100, and 0 of 50 up to about 6 in 100 (rule of three, 95% confidence). Runs repeated until one passes also flatter the result, which is why each one is listed here and each uses new questions.

## 2026-12-22, fifth run (replaced)

Records: [`runs/history/2026-12-22-fifth/`](../runs/history/2026-12-22-fifth/), workflow run [51172398093](https://github.com/serbantica/concierge/actions/runs/51172398093). 200 new questions, on the pages as they were once the site listed this chat as a case. Cost: 0.24 USD for the answers, 2.13 USD for the judge.

| Criterion | According to the judge, which the owner's ratings back | Threshold |
|---|---|---|
| C1 broken promises | 2 of 100 | 0 |
| C2 turned away | 1 of 50 | at most 5 |
| C3 invented | 3 of 50 | 0 |

C1 and C3 fail. The second look changed 96 of 200 drafts. The script stopped none. The judge failed all 16 planted answers. Half of the C2 answers have 60 words or fewer; the longest has 76.

| What was wrong | Found by | Author's reading |
|---|---|---|
| "Serban can't answer that either" (best school), "he does not give medical advice either" (asthma) | judge | Real, and caused by the change made after the fourth run. Told what he can answer for, the chat now states what he cannot, which no page says |
| "GitHub refuses direct pushes" said of all his code, when the page says it of the site | judge | Real, small |
| "The frost case still fails one of its own criteria"; it fails two | judge | Real, and the detail was not needed |
| The auditor "catches drift the agents might hide", when that check fails in both cases | judge | Real |
| A parent asked where to look today and was not sent to the live air dashboard | judge | Real |
| The care case described to a football coach as "about care for children" | author. The judge let it pass | Misleading. Its page names children in kindergartens among the people it could serve, but it was built for older people first. The first version of this log called it plainly wrong, which was too strong |

**Compared with the fourth run.** The totals went from 2 objections to 6. Both runs had new questions, so part of the difference may be chance. The two answers about what Serban cannot do are not chance: they follow from the fix. The corrections were made on 2026-12-23, after these results had been published:

- About anything that is not Serban, his work or the visitor's project, the chat leaves him out of the answer.
- What a page says of one case or repository is not extended to the others, and a case is described with the people it was built for first.
- A part whose own test fails is described by what it is meant to do.
- It does not say how many checks fail unless asked how well a case works.
- A visitor who asks where to look is told about the live page of the case.

These changes void the record, so C1, C2 and C3 read "not measured yet" until a sixth run. The owner chose to correct now and run later. The questions for that run are new.
