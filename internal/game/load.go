package game

import (
	"embed"
	"fmt"
	"io/fs"
	"path"
	"sort"
	"strconv"
	"strings"
)

// Every level is one Markdown file in levels/, named like 07-the-berry-basket.md.
// The file starts with a small header (id, title, concept) between --- lines,
// then one "# Section" per field. Code sections hold a single fenced block.
//
//go:embed levels/*.md
var levelFiles embed.FS

// Levels holds every level in order, read from levels/ when the program starts.
var Levels = mustLoad(levelFiles)

// textSections are written as short Markdown (lines, bullets, numbered steps and
// code blocks); the browser renders them. codeSections hold one fenced block.
var (
	textSections = []string{"Story", "Lesson", "Task", "Hint"}
	codeSections = []string{"Starter", "Solution", "Expected"}
)

func mustLoad(fsys fs.FS) []Level {
	levels, err := LoadLevels(fsys)
	if err != nil {
		panic(err)
	}
	return levels
}

// LoadLevels reads every levels/*.md file in fsys, sorted by file name.
func LoadLevels(fsys fs.FS) ([]Level, error) {
	names, err := fs.Glob(fsys, "levels/*.md")
	if err != nil {
		return nil, err
	}
	sort.Strings(names)
	levels := make([]Level, 0, len(names))
	for _, name := range names {
		b, err := fs.ReadFile(fsys, name)
		if err != nil {
			return nil, err
		}
		l, err := ParseLevel(string(b))
		if err != nil {
			return nil, fmt.Errorf("%s: %w", path.Base(name), err)
		}
		levels = append(levels, l)
	}
	return levels, nil
}

// ParseLevel reads one level file. See the comment on levelFiles for the format.
func ParseLevel(src string) (Level, error) {
	src = strings.ReplaceAll(src, "\r\n", "\n")
	var l Level
	if !strings.HasPrefix(src, "---\n") {
		return l, fmt.Errorf("the file must start with a --- header")
	}
	header, body, ok := strings.Cut(src[4:], "\n---\n")
	if !ok {
		return l, fmt.Errorf("the header has no closing ---")
	}
	for _, line := range strings.Split(header, "\n") {
		key, val, ok := strings.Cut(line, ":")
		if !ok {
			return l, fmt.Errorf("header line %q has no colon", line)
		}
		val = strings.TrimSpace(val)
		switch strings.TrimSpace(key) {
		case "id":
			n, err := strconv.Atoi(val)
			if err != nil {
				return l, fmt.Errorf("id %q is not a number", val)
			}
			l.ID = n
		case "title":
			l.Title = val
		case "concept":
			l.Concept = val
		default:
			return l, fmt.Errorf("unknown header key %q", key)
		}
	}

	secs, err := splitSections(body)
	if err != nil {
		return l, err
	}
	for _, name := range textSections {
		if _, ok := secs[name]; !ok {
			return l, fmt.Errorf("missing section # %s", name)
		}
	}
	code := map[string]string{}
	for _, name := range codeSections {
		s, ok := secs[name]
		if !ok {
			return l, fmt.Errorf("missing section # %s", name)
		}
		c, err := fencedBlock(s)
		if err != nil {
			return l, fmt.Errorf("section # %s: %w", name, err)
		}
		code[name] = c
	}
	l.Story, l.Lesson, l.Task, l.Hint = secs["Story"], secs["Lesson"], secs["Task"], secs["Hint"]
	l.Starter, l.Solution, l.Expected = code["Starter"], code["Solution"], code["Expected"]
	return l, nil
}

// splitSections cuts the body at "# Name" lines. Lines inside ``` fences
// never start a section.
func splitSections(body string) (map[string]string, error) {
	secs := map[string]string{}
	name := ""
	var buf []string
	flush := func() {
		if name != "" {
			secs[name] = strings.Trim(strings.Join(buf, "\n"), "\n")
		}
	}
	fence := false
	for _, line := range strings.Split(body, "\n") {
		if strings.HasPrefix(line, "```") {
			fence = !fence
		}
		if !fence && strings.HasPrefix(line, "# ") {
			flush()
			name, buf = strings.TrimSpace(line[2:]), nil
			if _, dup := secs[name]; dup {
				return nil, fmt.Errorf("section # %s appears twice", name)
			}
			continue
		}
		if name == "" && strings.TrimSpace(line) != "" {
			return nil, fmt.Errorf("text before the first section: %q", line)
		}
		buf = append(buf, line)
	}
	if fence {
		return nil, fmt.Errorf("a ``` block is never closed")
	}
	flush()
	return secs, nil
}

// fencedBlock returns what is inside the one ``` block of a section, with a
// final newline, so it reads like a normal source file.
func fencedBlock(s string) (string, error) {
	lines := strings.Split(s, "\n")
	if len(lines) < 2 || !strings.HasPrefix(lines[0], "```") || lines[len(lines)-1] != "```" {
		return "", fmt.Errorf("must be exactly one ``` block")
	}
	inner := lines[1 : len(lines)-1]
	for _, ln := range inner {
		if strings.HasPrefix(ln, "```") {
			return "", fmt.Errorf("must be exactly one ``` block")
		}
	}
	return strings.Join(inner, "\n") + "\n", nil
}
