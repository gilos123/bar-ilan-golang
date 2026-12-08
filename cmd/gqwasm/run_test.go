package main

import (
	"strings"
	"testing"

	"github.com/gilos123/bar-ilan-golang/internal/sandbox"
)

func TestRunPrints(t *testing.T) {
	src := "package main\n\nimport (\n\t\"fmt\"\n\t\"strings\"\n\t\"sort\"\n)\n\nfunc main() {\n\ts := []int{3, 1, 2}\n\tsort.Ints(s)\n\tfmt.Println(strings.ToUpper(\"hi\"), s)\n}\n"
	res := run(src)
	if res.Stage != "ok" || res.Output != "HI [1 2 3]\n" {
		t.Fatalf("got %+v", res)
	}
}

func TestRunCompileError(t *testing.T) {
	res := run("package main\n\nimport \"fmt\"\n\nfunc main() {\n\tfmt.Printn(\"hi\")\n}\n")
	if res.Stage != "compile" || !strings.Contains(res.Error, "Line 6") {
		t.Fatalf("got %+v", res)
	}
}

func TestRunUnusedImport(t *testing.T) {
	res := run("package main\n\nimport \"fmt\"\n\nfunc main() {\n}\n")
	if res.Stage != "compile" || !strings.Contains(res.Error, "Line 3") || !strings.Contains(res.Error, "imported and not used") {
		t.Fatalf("got %+v", res)
	}
	res = run("package main\n\nimport \"fmt\"\n\nfunc main() {\n\tx := 3\n\tfmt.Println(\"hi\")\n}\n")
	if res.Stage != "compile" || !strings.Contains(res.Error, "declared and not used") {
		t.Fatalf("got %+v", res)
	}
}

func TestRunPanic(t *testing.T) {
	res := run("package main\n\nfunc main() {\n\tvar s []int\n\t_ = s[3]\n}\n")
	if res.Stage != "run" || !strings.Contains(res.Error, "index out of range") {
		t.Fatalf("got %+v", res)
	}
	t.Logf("%+v", res)
}

func TestRunBlocksImports(t *testing.T) {
	if res := run("package main\n\nimport \"os\"\n\nfunc main() { os.Exit(1) }\n"); res.Stage != "check" {
		t.Fatalf("os allowed: %+v", res)
	}
}

// Every allowed package must be available in the interpreter.
func TestSymbolsMatchSandbox(t *testing.T) {
	for pkg := range sandbox.AllowedImports {
		name := pkg[strings.LastIndex(pkg, "/")+1:]
		if _, ok := symbols[pkg+"/"+name]; !ok {
			t.Errorf("allowed package %q has no interpreter symbols (run go generate ./cmd/gqwasm/symbols)", pkg)
		}
	}
}

// The built-in println writes to stderr in real Go, so it must not end up in
// the output that is compared with the level's goal.
func TestBuiltinPrintlnGoesToStderr(t *testing.T) {
	res := run("package main\n\nimport \"fmt\"\n\nfunc main() {\n\tprintln(\"debug\", 1)\n\tprint(\"x\")\n\tfmt.Println(\"hi\")\n}\n")
	if res.Stage != "ok" || res.Output != "hi\n" || res.Error != "debug 1\nx" {
		t.Fatalf("got %+v", res)
	}
	// A function the player named println is theirs and keeps working.
	res = run("package main\n\nimport \"fmt\"\n\nfunc main() {\n\tprintln := func(s string) { fmt.Println(s) }\n\tprintln(\"mine\")\n}\n")
	if res.Stage != "ok" || res.Output != "mine\n" {
		t.Fatalf("got %+v", res)
	}
}

func TestRunMissingMain(t *testing.T) {
	res := run("package main\n\nfunc helper() {}\n")
	if res.Stage != "compile" || res.Error != sandbox.MissingMain {
		t.Fatalf("got %+v", res)
	}
}

func TestRunPanicMatchesServer(t *testing.T) {
	res := run("package main\n\nfunc main() {\n\tpanic(\"boom\")\n}\n")
	if res.Stage != "run" || !strings.HasPrefix(res.Error, "panic: boom") {
		t.Fatalf("got %+v", res)
	}
	res = run("package main\n\nimport \"fmt\"\n\ntype W struct{ N int }\n\nfunc main() {\n\tvar w *W\n\tfmt.Println(w.N)\n}\n")
	if res.Stage != "run" || !strings.Contains(res.Error, "nil pointer dereference") || !strings.Contains(res.Error, "Tip:") {
		t.Fatalf("got %+v", res)
	}
}
