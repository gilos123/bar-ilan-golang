package game

import "strings"

// Level is one challenge in Gopher Quest.
type Level struct {
	ID       int    `json:"id"`
	Title    string `json:"title"`
	Concept  string `json:"concept"`
	Story    string `json:"story"`
	Lesson   string `json:"lesson"`
	Task     string `json:"task"`
	Starter  string `json:"starter"`
	Hint     string `json:"hint"`
	Expected string `json:"-"` // exact stdout expected (trailing whitespace ignored)
	Solution string `json:"-"` // reference solution, used by tests
}

// PublicLevel is what the browser sees. The expected output is shown so
// beginners know what they are aiming for; the solution stays on the server.
type PublicLevel struct {
	Level
	ExpectedOutput string `json:"expectedOutput"`
}

// ByID finds a level by its number. ok is false for an unknown number.
func ByID(id int) (Level, bool) {
	for _, l := range Levels {
		if l.ID == id {
			return l, true
		}
	}
	return Level{}, false
}

// Public returns every level in the safe form that may be sent to the browser.
func Public() []PublicLevel {
	out := make([]PublicLevel, 0, len(Levels))
	for _, l := range Levels {
		out = append(out, PublicLevel{Level: l, ExpectedOutput: NormalizeOutput(l.Expected)})
	}
	return out
}

// NormalizeOutput trims trailing spaces on each line and trailing blank lines,
// and turns Windows line endings into plain newlines.
func NormalizeOutput(s string) string {
	s = strings.ReplaceAll(s, "\r\n", "\n")
	lines := strings.Split(s, "\n")
	for i, ln := range lines {
		lines[i] = strings.TrimRight(ln, " \t")
	}
	return strings.TrimRight(strings.Join(lines, "\n"), "\n")
}

// CheckOutput reports whether a program's output solves level l. Small
// differences that a beginner can't see (trailing spaces, a missing final
// newline, Windows line endings) don't count.
func CheckOutput(l Level, got string) bool {
	return NormalizeOutput(got) == NormalizeOutput(l.Expected)
}
