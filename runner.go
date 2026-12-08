package main

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"go/parser"
	"go/token"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"
)

// Limits that keep a player's program from hurting the server.
const (
	maxSourceBytes = 64 << 10
	maxOutputBytes = 64 << 10
	buildTimeout   = 30 * time.Second
	runTimeout     = 5 * time.Second
	maxConcurrent  = 4
)

// allowedImports is the set of standard library packages a player may use.
// Anything that touches the file system, network or other processes is left out.
var allowedImports = map[string]bool{
	"errors":       true,
	"fmt":          true,
	"math":         true,
	"sort":         true,
	"slices":       true,
	"maps":         true,
	"strconv":      true,
	"strings":      true,
	"unicode":      true,
	"unicode/utf8": true,
}

// RunResult is the outcome of compiling and running a player's program.
type RunResult struct {
	Output   string `json:"output"`             // program stdout
	Error    string `json:"error,omitempty"`    // compile errors, runtime panics or stderr, made friendly
	Stage    string `json:"stage"`              // "check", "compile", "run" or "ok"
	TimedOut bool   `json:"timedOut,omitempty"` // the program ran too long
}

// Runner compiles and runs Go programs with the local Go toolchain.
type Runner struct {
	GoBin string
	sem   chan struct{}
}

func NewRunner() *Runner {
	goBin := "go"
	if p, err := exec.LookPath("go"); err == nil {
		goBin = p
	}
	return &Runner{GoBin: goBin, sem: make(chan struct{}, maxConcurrent)}
}

var (
	runnerOnce sync.Once
	defaultRun *Runner
)

func defaultRunner() *Runner {
	runnerOnce.Do(func() { defaultRun = NewRunner() })
	return defaultRun
}

// CheckSource parses the program and rejects anything outside the beginner sandbox.
func CheckSource(src string) error {
	if len(src) > maxSourceBytes {
		return fmt.Errorf("your program is too long (limit %d KB)", maxSourceBytes>>10)
	}
	fset := token.NewFileSet()
	f, err := parser.ParseFile(fset, "main.go", src, parser.ImportsOnly)
	if err != nil {
		// Let the compiler report syntax errors with its usual messages.
		return nil
	}
	if f.Name.Name != "main" {
		return errors.New("the first line must be: package main")
	}
	for _, imp := range f.Imports {
		path, _ := strconv.Unquote(imp.Path.Value)
		if path == "C" {
			return errors.New("cgo is not available in Gopher Quest")
		}
		if !allowedImports[path] {
			return fmt.Errorf("the package %q is not available in Gopher Quest. You can use: %s", path, allowedList())
		}
	}
	return nil
}

func allowedList() string {
	names := make([]string, 0, len(allowedImports))
	for k := range allowedImports {
		names = append(names, k)
	}
	sort.Strings(names)
	return strings.Join(names, ", ")
}

// Run checks, compiles and runs src, returning its output.
func (r *Runner) Run(ctx context.Context, src string) RunResult {
	if err := CheckSource(src); err != nil {
		return RunResult{Stage: "check", Error: err.Error()}
	}

	select {
	case r.sem <- struct{}{}:
		defer func() { <-r.sem }()
	case <-ctx.Done():
		return RunResult{Stage: "check", Error: "the server is busy, please try again"}
	}

	dir, err := os.MkdirTemp("", "gopherquest-*")
	if err != nil {
		return RunResult{Stage: "compile", Error: "could not prepare a workspace: " + err.Error()}
	}
	defer os.RemoveAll(dir)

	files := map[string]string{
		"go.mod":  "module play\n\ngo 1.22\n",
		"main.go": src,
	}
	for name, body := range files {
		if err := os.WriteFile(filepath.Join(dir, name), []byte(body), 0o600); err != nil {
			return RunResult{Stage: "compile", Error: "could not write your program: " + err.Error()}
		}
	}

	bin := filepath.Join(dir, "play")
	bctx, cancel := context.WithTimeout(ctx, buildTimeout)
	defer cancel()
	build := exec.CommandContext(bctx, r.GoBin, "build", "-o", bin, ".")
	build.Dir = dir
	build.Env = append(os.Environ(), "CGO_ENABLED=0", "GOFLAGS=-mod=mod", "GOTOOLCHAIN=local", "GOWORK=off")
	var buildOut bytes.Buffer
	build.Stdout = &buildOut
	build.Stderr = &buildOut
	if err := build.Run(); err != nil {
		if bctx.Err() != nil {
			return RunResult{Stage: "compile", Error: "compiling took too long, please try again", TimedOut: true}
		}
		return RunResult{Stage: "compile", Error: friendlyCompileError(buildOut.String())}
	}

	rctx, rcancel := context.WithTimeout(ctx, runTimeout)
	defer rcancel()
	run := exec.CommandContext(rctx, bin)
	run.Dir = dir
	run.Env = []string{"HOME=" + dir}
	stdout := &limitedBuffer{max: maxOutputBytes}
	stderr := &limitedBuffer{max: maxOutputBytes}
	run.Stdout = stdout
	run.Stderr = stderr
	err = run.Run()

	res := RunResult{Stage: "ok", Output: stdout.String()}
	if stdout.truncated {
		res.Output += "\n... (output cut off, it was too long)"
	}
	switch {
	case rctx.Err() == context.DeadlineExceeded:
		res.Stage = "run"
		res.TimedOut = true
		res.Error = fmt.Sprintf("your program ran longer than %s. Is there a loop that never ends?", runTimeout)
	case err != nil:
		res.Stage = "run"
		msg := strings.TrimSpace(stderr.String())
		if msg == "" {
			msg = err.Error()
		}
		res.Error = friendlyRuntimeError(msg)
	case stderr.Len() > 0:
		res.Error = strings.TrimSpace(stderr.String())
	}
	return res
}

var compileLineRe = regexp.MustCompile(`(?m)^\.?/?main\.go:(\d+):(\d+): `)

// friendlyCompileError strips tool noise and turns "./main.go:5:2:" into "Line 5:".
func friendlyCompileError(out string) string {
	var lines []string
	for _, ln := range strings.Split(out, "\n") {
		if strings.HasPrefix(ln, "# ") || strings.TrimSpace(ln) == "" {
			continue
		}
		lines = append(lines, compileLineRe.ReplaceAllString(ln, "Line $1: "))
	}
	if len(lines) == 0 {
		return "your program did not compile"
	}
	msg := strings.Join(lines, "\n")
	switch {
	case strings.Contains(msg, "imported and not used"):
		msg += "\n\nTip: Go refuses imports you don't use. Use the package in your code, or delete the import."
	case strings.Contains(msg, "declared and not used"):
		msg += "\n\nTip: Go refuses variables you never use. Print it or use it somewhere."
	}
	return msg
}

func friendlyRuntimeError(msg string) string {
	// Keep the panic message and the first line in main.go, drop runtime internals.
	lines := strings.Split(msg, "\n")
	var keep []string
	for i, ln := range lines {
		if i == 0 {
			keep = append(keep, ln)
			continue
		}
		if strings.Contains(ln, "/main.go:") {
			idx := strings.Index(ln, "main.go:")
			rest := ln[idx+len("main.go:"):]
			if sp := strings.IndexAny(rest, " \t"); sp >= 0 {
				rest = rest[:sp]
			}
			keep = append(keep, "(happened on line "+rest+")")
			break
		}
	}
	return strings.Join(keep, "\n")
}

// limitedBuffer stops collecting after max bytes but keeps the program running.
type limitedBuffer struct {
	buf       bytes.Buffer
	max       int
	truncated bool
}

func (b *limitedBuffer) Write(p []byte) (int, error) {
	room := b.max - b.buf.Len()
	if room <= 0 {
		b.truncated = true
		return len(p), nil
	}
	if len(p) > room {
		b.buf.Write(p[:room])
		b.truncated = true
		return len(p), nil
	}
	return b.buf.Write(p)
}

func (b *limitedBuffer) String() string { return b.buf.String() }
func (b *limitedBuffer) Len() int       { return b.buf.Len() }
