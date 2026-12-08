package main

import (
	"encoding/json"
	"log"
	"net"
	"net/http"
	"slices"
	"strings"
	"sync"
	"time"

	"github.com/gilos123/bar-ilan-golang/internal/leaderboard"
)

// scoreRequest is the JSON body of POST /api/score and POST /api/leave.
// The game sends only a random player id, a nickname, stars and levels.
type scoreRequest struct {
	Player string `json:"player"`
	Name   string `json:"name"`
	Stars  int    `json:"stars"`
	Levels int    `json:"levels"`
}

// addLeaderboardRoutes adds the leaderboard API. All the rules (who may join,
// how scores are kept, how players rank) are in internal/leaderboard; the
// database only stores rows.
func addLeaderboardRoutes(mux *http.ServeMux, b leaderboard.Board) {
	limit := newRateLimiter(30, time.Minute)

	// fail answers a leaderboard error: the player's own mistakes get their
	// message, anything else is logged and gets a general one.
	fail := func(w http.ResponseWriter, err error) {
		if leaderboard.IsInvalid(err) {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": err.Error()})
			return
		}
		log.Printf("leaderboard: %v", err)
		writeJSON(w, http.StatusBadGateway, map[string]string{"error": "the leaderboard database is not answering"})
	}

	readBody := func(w http.ResponseWriter, req *http.Request) (scoreRequest, bool) {
		var body scoreRequest
		if !limit.allow(clientIP(req)) {
			writeJSON(w, http.StatusTooManyRequests, map[string]string{"error": "too many requests, try again in a minute"})
			return body, false
		}
		req.Body = http.MaxBytesReader(w, req.Body, 4096)
		if err := json.NewDecoder(req.Body).Decode(&body); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "bad request: " + err.Error()})
			return body, false
		}
		return body, true
	}

	mux.HandleFunc("GET /api/leaderboard", func(w http.ResponseWriter, req *http.Request) {
		rows, err := b.Rows(req.Context(), req.URL.Query().Get("player"))
		if err != nil {
			fail(w, err)
			return
		}
		writeJSON(w, http.StatusOK, rows)
	})

	mux.HandleFunc("POST /api/score", func(w http.ResponseWriter, req *http.Request) {
		body, ok := readBody(w, req)
		if !ok {
			return
		}
		rank, err := b.Submit(req.Context(), body.Player, body.Name, body.Stars, body.Levels)
		if err != nil {
			fail(w, err)
			return
		}
		writeJSON(w, http.StatusOK, map[string]int{"rank": rank})
	})

	mux.HandleFunc("POST /api/leave", func(w http.ResponseWriter, req *http.Request) {
		body, ok := readBody(w, req)
		if !ok {
			return
		}
		if err := b.Leave(req.Context(), body.Player); err != nil {
			fail(w, err)
			return
		}
		writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
	})
}

// withCORS lets the listed web sites (such as the GitHub Pages game) call
// /api/ from the browser. Other sites get no CORS headers, so browsers block them.
func withCORS(next http.Handler, origins []string) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, req *http.Request) {
		origin := req.Header.Get("Origin")
		if origin != "" && strings.HasPrefix(req.URL.Path, "/api/") && slices.Contains(origins, origin) {
			h := w.Header()
			h.Set("Access-Control-Allow-Origin", origin)
			h.Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
			h.Set("Access-Control-Allow-Headers", "Content-Type")
			h.Set("Access-Control-Max-Age", "86400")
			h.Add("Vary", "Origin")
			if req.Method == http.MethodOptions {
				w.WriteHeader(http.StatusNoContent)
				return
			}
		}
		next.ServeHTTP(w, req)
	})
}

// clientIP is the caller's address. Behind a host's proxy (like Render) the
// real address is the first one in X-Forwarded-For.
func clientIP(req *http.Request) string {
	if f := req.Header.Get("X-Forwarded-For"); f != "" {
		ip, _, _ := strings.Cut(f, ",")
		return strings.TrimSpace(ip)
	}
	host, _, err := net.SplitHostPort(req.RemoteAddr)
	if err != nil {
		return req.RemoteAddr
	}
	return host
}

// rateLimiter allows each address n requests per window, so one script
// can't flood the leaderboard.
type rateLimiter struct {
	mu     sync.Mutex
	n      int
	window time.Duration
	start  time.Time
	counts map[string]int
}

func newRateLimiter(n int, window time.Duration) *rateLimiter {
	return &rateLimiter{n: n, window: window, counts: map[string]int{}}
}

func (l *rateLimiter) allow(key string) bool {
	l.mu.Lock()
	defer l.mu.Unlock()
	if now := time.Now(); now.Sub(l.start) > l.window {
		l.start, l.counts = now, map[string]int{}
	}
	l.counts[key]++
	return l.counts[key] <= l.n
}
