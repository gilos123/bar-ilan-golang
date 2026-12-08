package main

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

func levelByID(id int) (Level, bool) {
	for _, l := range levels {
		if l.ID == id {
			return l, true
		}
	}
	return Level{}, false
}

func publicLevels() []PublicLevel {
	out := make([]PublicLevel, 0, len(levels))
	for _, l := range levels {
		out = append(out, PublicLevel{Level: l, ExpectedOutput: normalizeOutput(l.Expected)})
	}
	return out
}

// normalizeOutput trims trailing spaces on each line and trailing blank lines,
// and turns Windows line endings into plain newlines.
func normalizeOutput(s string) string {
	s = strings.ReplaceAll(s, "\r\n", "\n")
	lines := strings.Split(s, "\n")
	for i, ln := range lines {
		lines[i] = strings.TrimRight(ln, " \t")
	}
	return strings.TrimRight(strings.Join(lines, "\n"), "\n")
}

func checkOutput(l Level, got string) bool {
	return normalizeOutput(got) == normalizeOutput(l.Expected)
}
