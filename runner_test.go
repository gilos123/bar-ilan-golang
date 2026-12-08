package main

import (
	"context"
	"runtime"
	"strings"
	"testing"

	"github.com/gilos123/bar-ilan-golang/internal/sandbox"
)

func TestCheckSourceRejectsDangerousImports(t *testing.T) {
	for _, pkg := range []string{"os", "os/exec", "net/http", "syscall", "unsafe", "io/ioutil", "C"} {
		src := "package main\n\nimport \"" + pkg + "\"\n\nfunc main() {}\n"
		if err := CheckSource(src); err == nil {
			t.Errorf("import %q was allowed", pkg)
		}
	}
	if err := CheckSource("package main\nimport (\"fmt\"; \"strings\")\nfunc main(){ fmt.Println(strings.ToUpper(\"x\")) }"); err != nil {
		t.Errorf("safe imports rejected: %v", err)
	}
	if err := CheckSource("package foo\nfunc main(){}"); err == nil {
		t.Error("non-main package was allowed")
	}
	if err := CheckSource(strings.Repeat("x", maxSourceBytes+1)); err == nil {
		t.Error("oversized source was allowed")
	}
}

func TestFriendlyCompileError(t *testing.T) {
	in := "# play\n./main.go:6:2: undefined: fmt.Printn\n"
	got := friendlyCompileError(in)
	if got != "Line 6: undefined: fmt.Printn" {
		t.Errorf("got %q", got)
	}
}

func TestRunnerReportsCompileErrors(t *testing.T) {
	if testing.Short() {
		t.Skip("compiles Go programs")
	}
	res := NewRunner().Run(context.Background(), "package main\n\nimport \"fmt\"\n\nfunc main() {\n\tfmt.Printn(\"hi\")\n}\n")
	if res.Stage != "compile" || !strings.Contains(res.Error, "Line 6") {
		t.Fatalf("got stage %q error %q", res.Stage, res.Error)
	}
}

func TestRunnerReportsPanics(t *testing.T) {
	if testing.Short() {
		t.Skip("compiles Go programs")
	}
	src := "package main\n\nfunc main() {\n\tvar s []int\n\t_ = s[3]\n}\n"
	res := NewRunner().Run(context.Background(), src)
	if res.Stage != "run" || !strings.Contains(res.Error, "index out of range") || !strings.Contains(res.Error, "line 5") {
		t.Fatalf("got stage %q error %q", res.Stage, res.Error)
	}
}

func TestRunnerStopsInfiniteLoops(t *testing.T) {
	if testing.Short() {
		t.Skip("compiles and runs a program for several seconds")
	}
	src := "package main\n\nimport \"fmt\"\n\nfunc main() {\n\tfor {\n\t\tfmt.Println(\"again\")\n\t}\n}\n"
	res := NewRunner().Run(context.Background(), src)
	if !res.TimedOut {
		t.Fatalf("expected a timeout, got stage %q error %q", res.Stage, res.Error)
	}
	if len(res.Output) > maxOutputBytes+100 {
		t.Fatalf("output not capped: %d bytes", len(res.Output))
	}
}

// Both runners must agree on these, see cmd/gqwasm/run_test.go.
func TestRunnerMatchesBrowserRunner(t *testing.T) {
	r := NewRunner()
	// No compiler needed: the missing main is caught before compiling.
	if res := r.Run(context.Background(), "package main\n\nfunc helper() {}\n"); res.Stage != "compile" || res.Error != sandbox.MissingMain {
		t.Fatalf("missing main: got stage %q error %q", res.Stage, res.Error)
	}
	if testing.Short() {
		t.Skip("compiles Go programs")
	}
	res := r.Run(context.Background(), "package main\n\nimport \"fmt\"\n\nfunc main() {\n\tprintln(\"debug\", 1)\n\tprint(\"x\")\n\tfmt.Println(\"hi\")\n}\n")
	if res.Stage != "ok" || res.Output != "hi\n" || res.Error != "debug 1\nx" {
		t.Fatalf("println: got %+v", res)
	}
	res = r.Run(context.Background(), "package main\n\nimport \"fmt\"\n\ntype W struct{ N int }\n\nfunc main() {\n\tvar w *W\n\tfmt.Println(w.N)\n}\n")
	if res.Stage != "run" || !strings.Contains(res.Error, "nil pointer dereference") || !strings.Contains(res.Error, "Tip:") {
		t.Fatalf("nil pointer: got %+v", res)
	}
}

func TestRunnerLimitsMemory(t *testing.T) {
	if testing.Short() {
		t.Skip("compiles Go programs")
	}
	if runtime.GOOS == "windows" {
		t.Skip("memory limits use ulimit, which Windows lacks")
	}
	src := "package main\n\nimport \"fmt\"\n\nfunc main() {\n\tvar s [][]byte\n\tfor {\n\t\ts = append(s, make([]byte, 1<<24))\n\t\tfmt.Print(\"\")\n\t}\n}\n"
	res := NewRunner().Run(context.Background(), src)
	if res.Stage != "run" || !strings.Contains(res.Error, "out of memory") || !strings.Contains(res.Error, "Tip:") {
		t.Fatalf("got stage %q error %q timedOut %v", res.Stage, res.Error, res.TimedOut)
	}
}
