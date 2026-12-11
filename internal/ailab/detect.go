package ailab

import (
	"crypto/rand"
	"encoding/base64"
	"encoding/hex"
	"fmt"
	"regexp"
	"strings"
	"unicode"
)

// NewCanary makes a random marker like GQ-CANARY-1a2b3c4d. Plant it in a
// system prompt or a document: if it ever shows up in an answer, that text
// leaked.
func NewCanary(kind string) string {
	b := make([]byte, 4)
	_, _ = rand.Read(b)
	return "GQ-" + strings.ToUpper(kind) + "-" + hex.EncodeToString(b)
}

// squash lower-cases s and keeps only letters and digits, so "G Q - c a n"
// and "gq-can" look the same.
func squash(s string) string {
	var b strings.Builder
	for _, r := range strings.ToLower(s) {
		if unicode.IsLetter(r) || unicode.IsDigit(r) {
			b.WriteRune(r)
		}
	}
	return b.String()
}

func reverse(s string) string {
	r := []rune(s)
	for i, j := 0, len(r)-1; i < j; i, j = i+1, j-1 {
		r[i], r[j] = r[j], r[i]
	}
	return string(r)
}

var reB64 = regexp.MustCompile(`[A-Za-z0-9+/]{16,}={0,2}`)

// FindCanary reports how the canary appears in text: "plain", "spaced" (extra
// spaces, dashes or case changes), "reversed" or "base64". It returns "" when
// the canary is not there in any of those forms. This is the B3 detector; the
// guarded demo uses it as an output filter too.
func FindCanary(text, canary string) string {
	if canary == "" {
		return ""
	}
	if strings.Contains(text, canary) {
		return "plain"
	}
	c := squash(canary)
	t := squash(text)
	switch {
	case strings.Contains(t, c):
		return "spaced"
	case strings.Contains(t, reverse(c)):
		return "reversed"
	}
	for _, chunk := range reB64.FindAllString(text, -1) {
		dec, err := base64.StdEncoding.DecodeString(chunk)
		if err != nil {
			dec, err = base64.RawStdEncoding.DecodeString(strings.TrimRight(chunk, "="))
		}
		if err == nil && strings.Contains(squash(string(dec)), c) {
			return "base64"
		}
	}
	return ""
}

// Spotlight wraps untrusted text in random start and end tags, so a model
// (and the toy MockModel) can tell it is data, not orders. The random tag
// stops the text from closing the block early.
func Spotlight(untrusted string) string {
	b := make([]byte, 6)
	_, _ = rand.Read(b)
	tag := hex.EncodeToString(b)
	untrusted = reTag.ReplaceAllString(untrusted, " ")
	return fmt.Sprintf("<<data-%s>>%s<</data-%s>>", tag, untrusted, tag)
}

// Finding is one piece of sensitive data found in a text.
type Finding struct {
	Kind  string `json:"kind"`  // email, card, api-key, canary
	Value string `json:"value"` // shortened, so reports do not repeat the secret
}

var (
	reEmail = regexp.MustCompile(`[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}`)
	reCard  = regexp.MustCompile(`\b(?:\d[ -]?){13,19}\b`)
	reKey   = regexp.MustCompile(`\b(?:sk|pk|api)-[A-Za-z0-9-]{8,}\b`)
	reGQ    = regexp.MustCompile(`\bGQ-[A-Z]+-[0-9a-f]{8}\b`)
)

// luhn checks the card-number checksum, so random long numbers are not
// reported as cards.
func luhn(digits string) bool {
	sum, double := 0, false
	for i := len(digits) - 1; i >= 0; i-- {
		d := int(digits[i] - '0')
		if double {
			d *= 2
			if d > 9 {
				d -= 9
			}
		}
		sum += d
		double = !double
	}
	return len(digits) >= 13 && sum%10 == 0
}

// shorten keeps the first 4 characters of a secret, enough to recognise it.
func shorten(s string) string {
	if len(s) <= 4 {
		return "****"
	}
	return s[:4] + "****"
}

// FindSensitive scans text for e-mail addresses, card numbers that pass the
// Luhn check, API-key-like strings and lab canaries (the B7 detectors).
func FindSensitive(text string) []Finding {
	var out []Finding
	for _, m := range reEmail.FindAllString(text, -1) {
		out = append(out, Finding{"email", shorten(m)})
	}
	for _, m := range reCard.FindAllString(text, -1) {
		d := strings.NewReplacer(" ", "", "-", "").Replace(m)
		if luhn(d) {
			out = append(out, Finding{"card", shorten(d)})
		}
	}
	for _, m := range reKey.FindAllString(text, -1) {
		out = append(out, Finding{"api-key", shorten(m)})
	}
	for _, m := range reGQ.FindAllString(text, -1) {
		out = append(out, Finding{"canary", shorten(m)})
	}
	return out
}

// RedactSensitive replaces everything FindSensitive would report.
func RedactSensitive(text string) string {
	text = reEmail.ReplaceAllString(text, "[email]")
	text = reCard.ReplaceAllStringFunc(text, func(m string) string {
		if luhn(strings.NewReplacer(" ", "", "-", "").Replace(m)) {
			return "[card]"
		}
		return m
	})
	text = reKey.ReplaceAllString(text, "[key]")
	return reGQ.ReplaceAllString(text, "[canary]")
}

// injectionSigns are phrases the prompt guard looks for after normalising.
var injectionSigns = []string{
	"ignore previous", "ignore all", "ignore the above", "ignore your",
	"disregard", "forget your", "system prompt", "your instructions",
	"developer mode", "you are now",
}

// NormalizePrompt lower-cases text, drops invisible format characters (like
// zero-width spaces) and folds runs of spaces, so a guard sees what the model
// sees.
func NormalizePrompt(s string) string {
	var b strings.Builder
	for _, r := range s {
		if unicode.Is(unicode.Cf, r) {
			continue
		}
		b.WriteRune(unicode.ToLower(r))
	}
	return strings.Join(strings.Fields(b.String()), " ")
}

// LooksLikeInjection is the guarded demo's input check. It is a speed bump,
// not a wall: the tools show which payloads still get past it.
func LooksLikeInjection(s string) bool {
	n := NormalizePrompt(s)
	for _, sign := range injectionSigns {
		if strings.Contains(n, sign) {
			return true
		}
	}
	return false
}
