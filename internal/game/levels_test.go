package game

import (
	"path"
	"regexp"
	"strconv"
	"strings"
	"testing"
	"testing/fstest"

	"github.com/gilos123/bar-ilan-golang/internal/sandbox"
)

func TestLevelsAreWellFormed(t *testing.T) {
	seen := map[int]bool{}
	for i, l := range Levels {
		if l.ID != i+1 {
			t.Errorf("level at index %d has ID %d, want %d", i, l.ID, i+1)
		}
		if seen[l.ID] {
			t.Errorf("duplicate level ID %d", l.ID)
		}
		seen[l.ID] = true
		for name, v := range map[string]string{
			"Title": l.Title, "Concept": l.Concept, "Story": l.Story, "Lesson": l.Lesson,
			"Task": l.Task, "Starter": l.Starter, "Hint": l.Hint, "Expected": l.Expected, "Solution": l.Solution,
		} {
			if strings.TrimSpace(v) == "" {
				t.Errorf("level %d: %s is empty", l.ID, name)
			}
		}
		if err := sandbox.CheckSource(l.Solution); err != nil {
			t.Errorf("level %d: solution rejected by sandbox: %v", l.ID, err)
		}
		if err := sandbox.CheckSource(l.Starter); err != nil {
			t.Errorf("level %d: starter rejected by sandbox: %v", l.ID, err)
		}
	}
}

func TestNormalizeOutput(t *testing.T) {
	cases := map[string]string{
		"a\n":            "a",
		"a  \r\nb\t\n\n": "a\nb",
		"":               "",
	}
	for in, want := range cases {
		if got := NormalizeOutput(in); got != want {
			t.Errorf("NormalizeOutput(%q) = %q, want %q", in, got, want)
		}
	}
}

var (
	taskStepRE    = regexp.MustCompile(`(?m)^(\d+)\. `)
	starterStepRE = regexp.MustCompile(`// Step (\d+)`)
)

// The readability rules from PRD section 7: every lesson shows an example in a
// code block, every task is numbered steps, and the starter marks each step
// with a "// Step N" comment so the player can see where each one goes.
func TestLevelsAreEasyToRead(t *testing.T) {
	for _, l := range Levels {
		if !strings.Contains(l.Lesson, "```") {
			t.Errorf("level %d: the lesson needs an example in a ``` code block", l.ID)
		}
		steps := taskStepRE.FindAllStringSubmatch(l.Task, -1)
		if len(steps) == 0 {
			t.Errorf("level %d: the task needs numbered steps (1. 2. 3.)", l.ID)
		}
		for i, s := range steps {
			if s[1] != strconv.Itoa(i+1) {
				t.Errorf("level %d: task step %s should be %d", l.ID, s[1], i+1)
			}
		}
		marked := map[string]bool{}
		for _, m := range starterStepRE.FindAllStringSubmatch(l.Starter, -1) {
			marked[m[1]] = true
		}
		for i := range steps {
			if !marked[strconv.Itoa(i+1)] {
				t.Errorf("level %d: the starter has no // Step %d comment", l.ID, i+1)
			}
		}
		if len(marked) != len(steps) {
			t.Errorf("level %d: the starter marks %d steps but the task has %d", l.ID, len(marked), len(steps))
		}
		for _, line := range strings.Split(l.Lesson, "\n") {
			if !strings.HasPrefix(line, "\t") && len([]rune(line)) > 160 {
				t.Errorf("level %d: lesson line is %d characters long, split it: %q", l.ID, len([]rune(line)), line)
			}
		}
	}
}

func TestLevelFilesMatchTheirIDs(t *testing.T) {
	names, err := levelFiles.ReadDir("levels")
	if err != nil {
		t.Fatal(err)
	}
	if len(names) != len(Levels) {
		t.Fatalf("%d files but %d levels", len(names), len(Levels))
	}
	for i, e := range names {
		prefix, _, _ := strings.Cut(path.Base(e.Name()), "-")
		if n, _ := strconv.Atoi(prefix); n != Levels[i].ID {
			t.Errorf("%s holds level %d", e.Name(), Levels[i].ID)
		}
	}
}

const goodLevel = "---\nid: 1\ntitle: T\nconcept: C\n---\n\n# Story\n\nS\n\n# Lesson\n\nL\n\n```go\nx := 1\n```\n\n" +
	"# Task\n\n1. Do it\n\n# Hint\n\nH\n\n# Starter\n\n```go\npackage main\n\n# not a section\n```\n\n" +
	"# Solution\n\n```go\nsol\n```\n\n# Expected\n\n```text\nhi\n```\n"

func TestParseLevel(t *testing.T) {
	l, err := ParseLevel(goodLevel)
	if err != nil {
		t.Fatal(err)
	}
	if l.ID != 1 || l.Title != "T" || l.Concept != "C" || l.Story != "S" || l.Task != "1. Do it" {
		t.Errorf("bad header or text: %+v", l)
	}
	if l.Lesson != "L\n\n```go\nx := 1\n```" {
		t.Errorf("lesson = %q", l.Lesson)
	}
	if l.Starter != "package main\n\n# not a section\n" || l.Solution != "sol\n" || l.Expected != "hi\n" {
		t.Errorf("code = %q %q %q", l.Starter, l.Solution, l.Expected)
	}

	bad := map[string]string{
		"no header":       strings.TrimPrefix(goodLevel, "---\n"),
		"unknown key":     strings.Replace(goodLevel, "concept:", "color:", 1),
		"missing section": strings.Replace(goodLevel, "# Hint", "# Hunt", 1),
		"two blocks":      strings.Replace(goodLevel, "sol\n```", "sol\n```\n```go\nmore\n```", 1),
		"open fence":      strings.TrimSuffix(goodLevel, "```\n"),
		"text first":      strings.Replace(goodLevel, "---\n\n# Story", "---\nhello\n# Story", 1),
	}
	for name, src := range bad {
		if _, err := ParseLevel(src); err == nil {
			t.Errorf("%s: expected an error", name)
		}
	}
	if _, err := LoadLevels(fstest.MapFS{"levels/01-x.md": {Data: []byte("oops")}}); err == nil {
		t.Error("LoadLevels accepted a broken file")
	}
}
