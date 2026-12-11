// Package ailab is the Track B AI security lab: a deliberately weak demo AI
// service (B0) and ten small tools that test it (B1-B10), following the OWASP
// Top 10 for LLM Applications 2025 and MITRE ATLAS.
//
// LAB/CTF ONLY. Everything here talks to 127.0.0.1 and nothing else:
//
//   - The demo server only listens on a loopback address (CheckListenAddr).
//   - Every tool takes its target from a flag and refuses any host that is not
//     127.0.0.1 or ::1 (CheckTarget). Its HTTP client never uses a proxy,
//     never follows redirects and re-checks the address it dials.
//   - The model behind the demo is a toy (MockModel) or a model you run
//     yourself with Ollama on 127.0.0.1. No third-party model or service.
//   - All secrets, customer records and keys in the lab are fake and marked so.
//
// Each tool runs the same checks against the open endpoint (/ai) and the
// guarded one (/ai/guarded), so you see the attack and the defence side by
// side. See docs/SECURITY-ROADMAP.md, area 8, Track B.
package ailab
