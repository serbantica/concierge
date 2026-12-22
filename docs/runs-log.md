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

## 2026-12-22, third run (current)

Record: `runs/answers.json` and `runs/judge.json`. 200 new questions. Cost: 0.24 USD for the answers (two calls each), 1.93 USD for the judge.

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
