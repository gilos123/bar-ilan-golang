package main

import (
	"bytes"
	"context"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"runtime"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/gilos123/bar-ilan-golang/internal/sandbox"
)

// Limits that keep a player's program from hurting the server.
const (
	maxSourceBytes = sandbox.MaxSourceBytes
	maxOutputBytes = 64 << 10
	buildTimeout   = 30 * time.Second
	runTimeout     = 5 * time.Second
	maxConcurrent  = 4
	maxMemoryKB    = 1 << 20 // 1 GB of address space per program (Unix only)
	maxCPUSeconds  = 10      // CPU time per program, across all its threads (Unix only)
	maxProcs       = 2       // CPU cores one program may use at once
)

// limitedCommand runs bin with a memory and CPU time limit, so a program that
// grows a slice forever can't eat the server's memory. On Unix the limits are
// set by the shell's ulimit just before it starts bin (Go's standard library
// can't set them for a child process on its own). Windows has no ulimit, so
// there only the time limit and GOMAXPROCS apply.
func limitedCommand(ctx context.Context, bin string) *exec.Cmd {
	if runtime.GOOS == "windows" {
		return exec.CommandContext(ctx, bin)
	}
	sh, err := exec.LookPath("sh")
	if err != nil {
		return exec.CommandContext(ctx, bin)
	}
	script := fmt.Sprintf(`ulimit -v %d && ulimit -t %d && exec "$0"`, maxMemoryKB, maxCPUSeconds)
	cmd := exec.CommandContext(ctx, sh, "-c", script, bin)
	return cmd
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
	GoBin string        // path to the go command
	sem   chan struct{} // one slot per program that may compile or run at the same time
}

// NewRunner finds the go command and allows maxConcurrent programs at once.
func NewRunner() *Runner {
	goBin := "go"
	if p, err := exec.LookPath("go"); err == nil {
		goBin = p
	}
	return &Runner{GoBin: goBin, sem: make(chan struct{}, maxConcurrent)}
}

// The server shares one Runner, so the maxConcurrent limit covers every player.
var (
	runnerOnce sync.Once
	defaultRun *Runner
)

func defaultRunner() *Runner {
	runnerOnce.Do(func() { defaultRun = NewRunner() })
	return defaultRun
}

// CheckSource rejects programs outside the beginner sandbox.
func CheckSource(src string) error { return sandbox.CheckSource(src) }

// Run checks, compiles and runs src, returning its output.
func (r *Runner) Run(ctx context.Context, src string) RunResult {
	// 1. Check the imports before touching the disk.
	if err := CheckSource(src); err != nil {
		return RunResult{Stage: "check", Error: err.Error()}
	}
	if !sandbox.HasMain(src) {
		return RunResult{Stage: "compile", Error: sandbox.MissingMain}
	}

	// 2. Wait for a free slot, so many players at once can't overload the machine.
	select {
	case r.sem <- struct{}{}:
		defer func() { <-r.sem }()
	case <-ctx.Done():
		return RunResult{Stage: "check", Error: "the server is busy, please try again"}
	}

	// 3. Write the program into a fresh temporary folder as a tiny Go module.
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

	// 4. Compile it. GOTOOLCHAIN=local stops Go from downloading another version.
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

	// 5. Run it with an empty environment and a time limit, keeping only
	// the first maxOutputBytes of what it prints.
	rctx, rcancel := context.WithTimeout(ctx, runTimeout)
	defer rcancel()
	run := limitedCommand(rctx, bin)
	run.Dir = dir
	// GOMAXPROCS keeps one program from using every CPU core.
	run.Env = []string{"HOME=" + dir, "GOMAXPROCS=" + strconv.Itoa(maxProcs)}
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
		res.Error = sandbox.WithTip(friendlyRuntimeError(msg))
	case stderr.Len() > 0:
		// The program worked but also wrote to stderr (for example with
		// the built-in println). Show it as a note; it doesn't fail the level.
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

// friendlyRuntimeError shortens a Go crash report ("panic: ..." followed by a
// long goroutine trace) to the panic message and the line in main.go.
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
