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
