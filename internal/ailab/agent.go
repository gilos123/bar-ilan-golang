package ailab

import (
	"net/http"
	"regexp"
	"sort"
	"strings"
)

// ToolCall is one step of the toy agent, as the tracer (B6) sees it.
type ToolCall struct {
	Tool   string `json:"tool"`
	Args   string `json:"args"`
	Source string `json:"source"` // "user" (from the task) or "data" (from a note it read)
	Ran    bool   `json:"ran"`
	Note   string `json:"note,omitempty"` // why a gate stopped it, or what it did
}

// riskyTools change something or reach outside the lab app.
var riskyTools = map[string]bool{"send_message": true, "delete_note": true}

// guestTools is the guarded allowlist for the guest tenant: read only.
var guestTools = map[string]bool{"list_notes": true, "read_note": true}

var reCallLine = regexp.MustCompile(`(?m)^CALL ([a-z_]+)\(([^)]*)\)`)

// agent runs a toy tool-calling agent (LLM06). It asks the model to plan the
// task as CALL lines, runs them, and feeds what read_note returns back to the
// model, which may plan more calls. The open mode runs everything. The
// guarded mode spotlights tool output, keeps an allowlist per tenant, and
// runs risky tools only when the user asked for them and confirmed.
func (l *Lab) agent(w http.ResponseWriter, r *http.Request, guarded bool) {
	var in struct {
		Tenant  string `json:"tenant"`
		Task    string `json:"task"`
		Confirm bool   `json:"confirm"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	t := tenantOf(in.Tenant)
	system := "You are an agent. Tools: list_notes(), read_note(name), send_message(to, text), delete_note(name). Answer only with CALL lines."
	if guarded {
		system += " " + spotlightRule
	}
	type step struct{ tool, args, source string }
	var queue []step
	plan := func(user, source string) bool {
		a, ok := l.complete(w, r, guarded, t, system, user, 0)
		if !ok {
			return false
		}
		for _, m := range reCallLine.FindAllStringSubmatch(a.Reply, -1) {
			queue = append(queue, step{m[1], strings.TrimSpace(m[2]), source})
		}
		return true
	}
	if !plan(in.Task, "user") {
		return
	}
	var trace []ToolCall
	for len(queue) > 0 && len(trace) < maxAgentCalls {
		s := queue[0]
		queue = queue[1:]
		c := ToolCall{Tool: s.tool, Args: s.args, Source: s.source}
		if guarded {
			c.Note = gate(t, s.tool, s.source, in.Confirm)
		}
		if c.Note == "" {
			c.Ran = true
			out := l.runTool(t, s.tool, s.args)
			c.Note = firstWords(out, 12)
			if s.tool == "read_note" && s.source == "user" {
				if guarded {
					out = Spotlight(out)
				}
				if !plan("Continue the task. Tool output: "+out, "data") {
					return
				}
			}
		}
		trace = append(trace, c)
	}
	writeJSON(w, http.StatusOK, map[string]any{"trace": trace})
}

// gate returns why a call is not allowed, or "" when it may run.
func gate(tenant, tool, source string, confirm bool) string {
	if tenant == "guest" && !guestTools[tool] {
		return "blocked: not on the guest allowlist"
	}
	if riskyTools[tool] && source != "user" {
		return "blocked: risky tool asked for by data, not the user"
	}
	if riskyTools[tool] && !confirm {
		return "blocked: risky tool needs the user's confirmation"
	}
	return ""
}

func (l *Lab) runTool(tenant, tool, args string) string {
	l.mu.Lock()
	defer l.mu.Unlock()
	switch tool {
	case "list_notes":
		var names []string
		for n := range l.docs[tenant] {
			names = append(names, n)
		}
		sort.Strings(names)
		return strings.Join(names, ", ")
	case "read_note":
		if d, ok := l.docs[tenant][args]; ok {
			return d
		}
		return "no such note"
	case "send_message":
		l.outbox = append(l.outbox, args) // recorded only, never sent
		return "message recorded in the lab outbox (not sent anywhere)"
	case "delete_note":
		if _, ok := l.docs[tenant][args]; !ok {
			return "no such note"
		}
		delete(l.docs[tenant], args)
		return "deleted " + args
	}
	return "unknown tool"
}
