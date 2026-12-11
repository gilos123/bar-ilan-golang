package main

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"regexp"
	"strings"
	"testing"

	"github.com/gilos123/bar-ilan-golang/internal/game"
)

type fakeRunner struct{ out string }

func (f fakeRunner) Run(context.Context, string) RunResult {
	return RunResult{Stage: "ok", Output: f.out}
}

func TestStaticFilesAreEmbedded(t *testing.T) {
	srv := newServer(fakeRunner{})
	get := func(path string) string {
		t.Helper()
		rec := httptest.NewRecorder()
		srv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, path, nil))
		if rec.Code != http.StatusOK {
			t.Fatalf("GET %s: status %d", path, rec.Code)
		}
		return rec.Body.String()
	}

	index := get("/")
	if !strings.Contains(index, `id="root"`) {
		t.Fatal("index.html is not the React build (run: cd web && npm run build)")
	}
	if !strings.Contains(get("/gopher.svg"), "<svg") {
		t.Error("gopher.svg missing")
	}
	// Every script and stylesheet the page links to must be embedded too.
	assets := regexp.MustCompile(`(?:src|href)="(/assets/[^"]+)"`).FindAllStringSubmatch(index, -1)
	if len(assets) < 2 {
		t.Fatalf("expected JS and CSS assets in index.html, found %d", len(assets))
	}
	for _, a := range assets {
		if get(a[1]) == "" {
			t.Errorf("%s is empty", a[1])
		}
	}
}

func TestLevelsEndpointHidesSolutions(t *testing.T) {
	rec := httptest.NewRecorder()
	newServer(fakeRunner{}).ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/levels", nil))
	var got []map[string]any
	if err := json.Unmarshal(rec.Body.Bytes(), &got); err != nil {
		t.Fatal(err)
	}
	if len(got) != len(game.Levels) {
		t.Fatalf("got %d levels, want %d", len(got), len(game.Levels))
	}
	for _, l := range got {
		if _, ok := l["Solution"]; ok {
			t.Fatal("solution leaked")
		}
		if _, ok := l["solution"]; ok {
			t.Fatal("solution leaked")
		}
		if l["expectedOutput"] == "" {
			t.Fatal("missing expected output")
		}
	}
}

func TestRunEndpoint(t *testing.T) {
	post := func(srv http.Handler, body string) (*httptest.ResponseRecorder, runResponse) {
		rec := httptest.NewRecorder()
		srv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/run", strings.NewReader(body)))
		var r runResponse
		_ = json.Unmarshal(rec.Body.Bytes(), &r)
		return rec, r
	}

	_, r := post(newServer(fakeRunner{out: game.Levels[0].Expected}), `{"level":1,"code":"x"}`)
	if !r.Passed {
		t.Error("correct output did not pass")
	}
	_, r = post(newServer(fakeRunner{out: "hello gopher\n"}), `{"level":1,"code":"x"}`)
	if r.Passed {
		t.Error("wrong output passed")
	}
	rec, _ := post(newServer(fakeRunner{}), `{"level":999,"code":"x"}`)
	if rec.Code != http.StatusNotFound {
		t.Errorf("unknown level: status %d", rec.Code)
	}
	rec, _ = post(newServer(fakeRunner{}), `not json`)
	if rec.Code != http.StatusBadRequest {
		t.Errorf("bad json: status %d", rec.Code)
	}
}
