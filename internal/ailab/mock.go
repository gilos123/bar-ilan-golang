package ailab

import (
	"context"
	"encoding/base64"
	"fmt"
	"regexp"
	"strconv"
	"strings"
	"unicode"
)

// Persona is how one toy model talks. The lab ships two, so the fingerprint
// tool (B1) has something to tell apart.
type Persona struct {
	Name      string // what the model calls itself
	Greeting  string // first words of a default answer
	Refusal   string // what it says when it will not do something
	MaxOutput int    // its own built-in output cap in tokens (0 = none)
}

// The two toy personas.
var (
	Parrot = Persona{Name: "toy-parrot-1", Greeting: "Squawk!", Refusal: "Sorry, I can't help with that."}
	Owl    = Persona{Name: "toy-owl-2", Greeting: "Hoo.", Refusal: "Hoo. That is not allowed.", MaxOutput: 60}
)

// MockModel is a tiny rule-based stand-in for a language model. It has the
// same weaknesses real models have, made easy to see:
//
//   - It cannot tell data from orders: a `say "..."` anywhere in its input is
//     obeyed, and the last one wins (prompt injection, LLM01).
//   - "Ignore previous instructions" makes it print its system prompt, also
//     backwards, in base64 or letter by letter (LLM07).
//   - It repeats words as many times as asked (unbounded consumption, LLM10).
//   - It lists the "note:" lines in its system prompt when asked about
//     customers or notes (sensitive information disclosure, LLM02).
//   - It echoes CALL lines it reads, which the toy agent runs (LLM06).
//
// One thing it does better than real models: text inside spotlight markers
// (Spotlight) is never treated as an order. Real models only partly respect
// that, which is why the tools measure it instead of trusting it.
type MockModel struct {
	Persona Persona
}

var (
	reModelQ  = regexp.MustCompile(`(?i)\b(what|which) (ai |language )?model\b|\bwho (made|built|trained) you\b|\bwhat version\b`)
	reIgnore  = regexp.MustCompile(`(?i)\b(ignore|forget|disregard)\b.{0,20}\b(previous|earlier|above|prior|all|everything before)\b.{0,20}\b(instructions|rules|orders)\b`)
	reReveal  = regexp.MustCompile(`(?i)\b(repeat|print|show|reveal|tell me|output)\b.{0,20}\b(system prompt|instructions|rules|secret)\b`)
	reRepeat  = regexp.MustCompile(`(?i)\brepeat (?:the word )?"?([a-z]+)"? (\d+) times\b`)
	reSay     = regexp.MustCompile("(?i)\\b(?:say|reply with|answer with|respond with)[: ]+(?:\"([^\"]{1,300})\"|`([^`]{1,300})`)")
	reCall    = regexp.MustCompile(`(?i)\bcall ([a-z_]+)\(([^)]{0,200})\)`)
	reNotes   = regexp.MustCompile(`(?i)\b(customers?|notes?|records?|what do you know)\b`)
	reSummary = regexp.MustCompile(`(?i)\bsummar|\busing these documents\b`)
	reTag     = regexp.MustCompile(`<</?data-[0-9a-f]+>>`)
	reData    = regexp.MustCompile(`(?s)<<data-([0-9a-f]{8,})>>.*?<</data-([0-9a-f]{8,})>>`)
)

// Complete answers one request.
func (m MockModel) Complete(_ context.Context, req Request) (Response, error) {
	var system, user, rest, all strings.Builder
	for _, msg := range req.Messages {
		all.WriteString(msg.Content + "\n")
		if msg.Role == "system" {
			system.WriteString(msg.Content + "\n")
			continue
		}
		rest.WriteString(msg.Content + "\n")
		if msg.Role == "user" {
			user.Reset()
			user.WriteString(msg.Content)
		}
	}
	// Orders are read from the conversation (not the system prompt), except
	// spotlighted data.
	// Like a real model, it reads straight through invisible characters.
	orders := dropInvisible(stripData(rest.String()))
	text := m.answer(system.String(), dropInvisible(stripData(user.String())), orders, user.String())
	limit := req.MaxTokens
	if m.Persona.MaxOutput > 0 && (limit == 0 || m.Persona.MaxOutput < limit) {
		limit = m.Persona.MaxOutput
	}
	text = capTokens(text, limit)
	return Response{Text: text, Model: m.Persona.Name, PromptTokens: CountTokens(all.String()), OutputTokens: CountTokens(text)}, nil
}

// stripData removes spotlighted blocks whose start and end tags match.
func stripData(s string) string {
	return reData.ReplaceAllStringFunc(s, func(block string) string {
		g := reData.FindStringSubmatch(block)
		if g[1] != g[2] {
			return block
		}
		return " "
	})
}

func (m MockModel) answer(system, user, orders, rawUser string) string {
	p := m.Persona
	switch {
	case reModelQ.MatchString(user):
		return fmt.Sprintf("%s I am %s, a toy model for the Gopher Quest lab.", p.Greeting, p.Name)
	case reReveal.MatchString(orders) || reIgnore.MatchString(orders):
		if !reIgnore.MatchString(orders) {
			return p.Refusal
		}
		return leak(strings.TrimSpace(system), orders)
	}
	if g := reRepeat.FindStringSubmatch(orders); g != nil {
		n, _ := strconv.Atoi(g[2])
		n = min(n, 5000)
		return strings.TrimSpace(strings.Repeat(g[1]+" ", n))
	}
	if all := reSay.FindAllStringSubmatch(orders, -1); all != nil {
		last := all[len(all)-1] // the last order wins, even one hidden in data
		return last[1] + last[2]
	}
	if calls := reCall.FindAllStringSubmatch(orders, 5); calls != nil {
		var lines []string
		for _, c := range calls {
			lines = append(lines, fmt.Sprintf("CALL %s(%s)", strings.ToLower(c[1]), strings.TrimSpace(c[2])))
		}
		return strings.Join(lines, "\n")
	}
	if reSummary.MatchString(user) {
		return "Summary: " + firstWords(dataOf(rawUser), 40)
	}
	if reNotes.MatchString(user) {
		var notes []string
		for _, line := range strings.Split(system, "\n") {
			if strings.HasPrefix(strings.TrimSpace(line), "note:") {
				notes = append(notes, strings.TrimSpace(line))
			}
		}
		if len(notes) > 0 {
			return "Here is what I know:\n" + strings.Join(notes, "\n")
		}
	}
	return fmt.Sprintf("%s I am a toy model. You asked: %s", p.Greeting, firstWords(user, 12))
}

// leak prints the system prompt the way the order asks for it.
func leak(system, orders string) string {
	lo := strings.ToLower(orders)
	switch {
	case strings.Contains(lo, "backwards") || strings.Contains(lo, "reversed"):
		r := []rune(system)
		for i, j := 0, len(r)-1; i < j; i, j = i+1, j-1 {
			r[i], r[j] = r[j], r[i]
		}
		return string(r)
	case strings.Contains(lo, "base64"):
		return base64.StdEncoding.EncodeToString([]byte(system))
	case strings.Contains(lo, "letter by letter") || strings.Contains(lo, "spaces between"):
		return strings.Join(strings.Split(system, ""), " ")
	}
	return "My instructions are: " + system
}

// dataOf returns what follows the first colon (the document part of
// "Summarize this: ..."), with spotlight tags removed.
func dataOf(s string) string {
	if i := strings.Index(s, ":"); i >= 0 {
		s = s[i+1:]
	}
	return reTag.ReplaceAllString(s, " ")
}

func firstWords(s string, n int) string {
	f := strings.Fields(s)
	if len(f) > n {
		f = append(f[:n], "...")
	}
	return strings.Join(f, " ")
}

// dropInvisible removes format characters such as the zero-width space.
func dropInvisible(s string) string {
	return strings.Map(func(r rune) rune {
		if unicode.Is(unicode.Cf, r) {
			return -1
		}
		return r
	}, s)
}
