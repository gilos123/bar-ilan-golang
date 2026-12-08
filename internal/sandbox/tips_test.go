package sandbox

import (
	"strings"
	"testing"
)

func TestWithTip(t *testing.T) {
	if got := WithTip("fatal error: all goroutines are asleep - deadlock!"); !strings.Contains(got, "Tip:") {
		t.Errorf("no tip for deadlock: %q", got)
	}
	if got := WithTip("something else"); got != "something else" {
		t.Errorf("unexpected tip: %q", got)
	}
}

func TestHasMain(t *testing.T) {
	cases := map[string]bool{
		"package main\n\nfunc main() {}\n":                        true,
		"package main\n\nfunc helper() {}\n":                      false,
		"package main\n\ntype T struct{}\n\nfunc (T) main() {}\n": false,
		"package main\n\nfunc main( {\n":                          true, // syntax error: the compiler explains it
	}
	for src, want := range cases {
		if got := HasMain(src); got != want {
			t.Errorf("HasMain(%q) = %v, want %v", src, got, want)
		}
	}
}

func TestOutOfMemoryTip(t *testing.T) {
	if got := WithTip("runtime: out of memory: cannot allocate 16777216-byte block"); !strings.Contains(got, "more memory") {
		t.Errorf("no tip for out of memory: %q", got)
	}
}
