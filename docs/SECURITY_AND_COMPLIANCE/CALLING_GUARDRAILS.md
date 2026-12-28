# Calling Safety and Compliance Guardrails

Engineering baseline only—not legal advice. Requirements depend on the caller, recipient, purpose, technology and jurisdiction. Obtain qualified legal review for each target market before live campaigns.

A campaign must not start until its owner/purpose/market are recorded; required consent evidence is verified; applicable do-not-call and internal suppression checks pass; recipient-local calling windows are satisfied; caller identity and message disclosures are approved; opt-out handling is tested; and provider capacity/rate limits are set.

Recheck suppression immediately before every call. Apply opt-outs immediately and prevent ordinary imports from reactivating them. Never infer consent from a failed call or absent keypad response.

Use bounded concurrency, attempts, retries and daily limits. Include pause, stop and global kill-switch controls. Notify parties and obtain required permission before recording; encrypt recordings, restrict access and set retention/deletion rules. Do not email recordings by default.

Maintain versioned jurisdiction rules for consent, permitted technologies, caller ID, calling windows, opt-out wording, recording notice and retention. CI must use synthetic numbers and mocked providers; no live calls in automated tests.
