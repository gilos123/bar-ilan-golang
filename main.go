// Gopher Quest is a small browser game that teaches Go to beginners.
// Run it with `go run .` and open http://localhost:8080.
package main

import (
	"context"
	"embed"
	"encoding/json"
	"flag"
	"github.com/gilos123/bar-ilan-golang/internal/game"
	"io/fs"
	"log"
	"net/http"
	"os"
	"time"
)

//go:embed static
var staticFiles embed.FS

type runRequest struct {
	Level int    `json:"level"`
	Code  string `json:"code"`
}

type runResponse struct {
	RunResult
	Passed   bool   `json:"passed"`
	Expected string `json:"expected"`
}

// codeRunner lets tests swap in a fake runner.
type codeRunner interface {
	Run(ctx context.Context, src string) RunResult
}

func newServer(r codeRunner) http.Handler {
	mux := http.NewServeMux()

	sub, err := fs.Sub(staticFiles, "static")
	if err != nil {
		panic(err)
	}
	mux.Handle("GET /", http.FileServer(http.FS(sub)))

	mux.HandleFunc("GET /api/levels", func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, http.StatusOK, game.Public())
	})

	mux.HandleFunc("POST /api/run", func(w http.ResponseWriter, req *http.Request) {
		req.Body = http.MaxBytesReader(w, req.Body, maxSourceBytes+4096)
		var body runRequest
		if err := json.NewDecoder(req.Body).Decode(&body); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "bad request: " + err.Error()})
			return
		}
		lvl, ok := game.ByID(body.Level)
		if !ok {
			writeJSON(w, http.StatusNotFound, map[string]string{"error": "unknown level"})
			return
		}
		ctx, cancel := context.WithTimeout(req.Context(), buildTimeout+runTimeout+5*time.Second)
		defer cancel()
		res := r.Run(ctx, body.Code)
		writeJSON(w, http.StatusOK, runResponse{
			RunResult: res,
			Passed:    res.Stage == "ok" && game.CheckOutput(lvl, res.Output),
			Expected:  game.NormalizeOutput(lvl.Expected),
		})
	})

	return mux
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

func main() {
	addr := flag.String("addr", defaultAddr(), "address to listen on")
	flag.Parse()

	srv := &http.Server{
		Addr:              *addr,
		Handler:           newServer(defaultRunner()),
		ReadHeaderTimeout: 10 * time.Second,
	}
	log.Printf("Gopher Quest is listening on %s (open http://localhost:8080 for the default)", *addr)
	log.Fatal(srv.ListenAndServe())
}

func defaultAddr() string {
	if p := os.Getenv("PORT"); p != "" {
		return ":" + p
	}
	return ":8080"
}
