package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gilos123/bar-ilan-golang/internal/leaderboard"
)

func TestLeaderboardAPI(t *testing.T) {
	srv := newServerWith(config{
		Board:   leaderboard.Board{Store: leaderboard.NewMemoryStore()},
		Origins: []string{"https://gilos123.github.io"},
	})
	do := func(method, path, body string) *httptest.ResponseRecorder {
		rec := httptest.NewRecorder()
		req := httptest.NewRequest(method, path, strings.NewReader(body))
		req.Header.Set("Origin", "https://gilos123.github.io")
		srv.ServeHTTP(rec, req)
		return rec
	}

	rec := do(http.MethodPost, "/api/score", `{"player":"aaaaaaaa-1","name":"Dana","stars":6,"levels":2}`)
	if rec.Code != http.StatusOK || strings.TrimSpace(rec.Body.String()) != `{"rank":1}` {
		t.Fatalf("score: %d %s", rec.Code, rec.Body)
	}
	if rec.Header().Get("Access-Control-Allow-Origin") != "https://gilos123.github.io" {
		t.Error("missing CORS header for the game's site")
	}

	rec = do(http.MethodGet, "/api/leaderboard?player=aaaaaaaa-1", "")
	var rows []leaderboard.Row
	if err := json.Unmarshal(rec.Body.Bytes(), &rows); err != nil || len(rows) != 1 || !rows[0].Me || rows[0].Name != "Dana" {
		t.Fatalf("board: %s", rec.Body)
	}
	if strings.Contains(rec.Body.String(), "aaaaaaaa-1") {
		t.Fatal("player ids must never be sent")
	}

	if rec = do(http.MethodPost, "/api/score", `{"player":"aaaaaaaa-1","name":"","stars":0,"levels":0}`); rec.Code != http.StatusBadRequest {
		t.Fatalf("bad name: %d", rec.Code)
	}
	if rec = do(http.MethodPost, "/api/leave", `{"player":"aaaaaaaa-1"}`); rec.Code != http.StatusOK {
		t.Fatalf("leave: %d %s", rec.Code, rec.Body)
	}
	if rec = do(http.MethodOptions, "/api/score", ""); rec.Code != http.StatusNoContent {
		t.Fatalf("preflight: %d", rec.Code)
	}
	// With no runner, /api/run is switched off.
	if rec = do(http.MethodPost, "/api/run", `{"level":1,"code":"x"}`); rec.Code != http.StatusServiceUnavailable {
		t.Fatalf("run without a runner: %d", rec.Code)
	}
}

func TestCORSOnlyForListedSites(t *testing.T) {
	srv := newServerWith(config{Board: leaderboard.Board{Store: leaderboard.NewMemoryStore()}, Origins: []string{"https://gilos123.github.io"}})
	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/api/leaderboard", nil)
	req.Header.Set("Origin", "https://evil.example")
	srv.ServeHTTP(rec, req)
	if rec.Header().Get("Access-Control-Allow-Origin") != "" {
		t.Fatal("an unlisted site got CORS access")
	}
}

func TestRateLimiter(t *testing.T) {
	l := newRateLimiter(2, 60e9)
	if !l.allow("a") || !l.allow("a") || l.allow("a") || !l.allow("b") {
		t.Fatal("limiter should allow 2 per address")
	}
}
