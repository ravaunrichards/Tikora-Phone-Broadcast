# 03 — Dialer Engine

Owns campaign execution and reliable transition of eligible leads into provider calls.

Subfolders: `Campaigns/`, `Call_Queue_And_Pacing/`, `Call_Sessions/`, `Retry_And_Recovery/`.

Use durable idempotent events, bounded workers, provider capacity limits and an immediate stop control. Do not implement uncontrolled high-volume calling.