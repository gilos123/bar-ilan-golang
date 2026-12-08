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
