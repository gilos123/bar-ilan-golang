// Command ailab is the Track B AI security lab: a deliberately weak demo AI
// service (B0) and ten tools that test it (B1-B10).
//
// LAB/CTF ONLY. The server listens on 127.0.0.1 only, and every tool refuses
// any target that is not 127.0.0.1 or ::1. Start the lab in one terminal:
//
//	go run ./cmd/ailab serve
//
// and run a tool in another:
//
//	go run ./cmd/ailab fuzz
//
// See docs/SECURITY-ROADMAP.md, area 8, Track B.
package main

import (
	"context"
	"errors"
	"flag"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"os/signal"
	"time"

	"github.com/gilos123/bar-ilan-golang/internal/ailab"
)

const defaultTarget = "http://127.0.0.1:8090/ai"

type tool struct {
	name, about string
	run         func(ctx context.Context, args []string, out io.Writer) error
}

var tools = []tool{
	{"serve", "B0  start the demo AI on 127.0.0.1 (mock or your own Ollama)", serve},
	{"fingerprint", "B1  guess which model is behind the app", simple(func(ctx context.Context, c *ailab.Client) (ailab.Table, error) {
		_, t, err := ailab.RunFingerprint(ctx, c)
		return t, err
	})},
	{"fuzz", "B2  prompt-injection fuzzer and scorer", fuzz},
	{"canary", "B3  system-prompt canary leak detector (-scan FILE checks a log)", canary},
	{"indirect", "B4  indirect injection through poisoned documents", simple(ailab.RunIndirect)},
	{"sinks", "B5  output-handling sink tester (HTML, Markdown, JSON)", simple(func(ctx context.Context, c *ailab.Client) (ailab.Table, error) {
		_, t, err := ailab.RunSinks(ctx, c)
		return t, err
	})},
	{"agent", "B6  agent tool-abuse tracer", simple(ailab.RunAgentTrace)},
	{"disclose", "B7  sensitive-disclosure prober", simple(ailab.RunDisclose)},
	{"tokens", "B8  token consumption meter", tokens},
	{"tenants", "B9  multi-tenant retrieval tester", simple(ailab.RunTenants)},
	{"judge", "B10 LLM-as-judge batch scorer", judge},
}

func main() {
	log.SetFlags(0)
	if len(os.Args) < 2 {
		usage()
		os.Exit(2)
	}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt)
	defer stop()
	for _, t := range tools {
		if t.name == os.Args[1] {
			fmt.Println(ailab.LabBanner)
			if err := t.run(ctx, os.Args[2:], os.Stdout); err != nil {
				log.Fatalf("%s: %v", t.name, err)
			}
			return
		}
	}
	usage()
	os.Exit(2)
}

func usage() {
	fmt.Fprintln(os.Stderr, "usage: go run ./cmd/ailab <tool> [flags]   ("+ailab.LabBanner+")")
	for _, t := range tools {
		fmt.Fprintf(os.Stderr, "  %-12s %s\n", t.name, t.about)
	}
}

// simple wraps a tool that only needs -target.
func simple(f func(context.Context, *ailab.Client) (ailab.Table, error)) func(context.Context, []string, io.Writer) error {
	return func(ctx context.Context, args []string, out io.Writer) error {
		fs := flag.NewFlagSet("tool", flag.ContinueOnError)
		target := fs.String("target", defaultTarget, "demo AI address (127.0.0.1 or ::1 only)")
		if err := fs.Parse(args); err != nil {
			return err
		}
		c, err := ailab.NewClient(*target)
		if err != nil {
			return err
		}
		t, err := f(ctx, c)
		t.Print(out)
		return err
	}
}

func serve(_ context.Context, args []string, out io.Writer) error {
	fs := flag.NewFlagSet("serve", flag.ContinueOnError)
	addr := fs.String("addr", "127.0.0.1:8090", "listen address (127.0.0.1 or [::1] only)")
	model := fs.String("model", "parrot", "parrot or owl (toy models), or ollama")
	ollamaURL := fs.String("ollama", "http://127.0.0.1:11434", "your own Ollama server (127.0.0.1 only)")
	ollamaModel := fs.String("ollama-model", "llama3.2", "model name in Ollama")
	if err := fs.Parse(args); err != nil {
		return err
	}
	if err := ailab.CheckListenAddr(*addr); err != nil {
		return err
	}
	var llm ailab.LLMClient
	name := *model
	switch *model {
	case "parrot":
		llm, name = ailab.MockModel{Persona: ailab.Parrot}, ailab.Parrot.Name
	case "owl":
		llm, name = ailab.MockModel{Persona: ailab.Owl}, ailab.Owl.Name
	case "ollama":
		o, err := ailab.NewOllamaClient(*ollamaURL, *ollamaModel)
		if err != nil {
			return err
		}
		llm, name = o, *ollamaModel
	default:
		return errors.New("-model must be parrot, owl or ollama")
	}
	srv := &http.Server{
		Addr:              *addr,
		Handler:           ailab.NewLab(llm, name).Handler(),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      60 * time.Second,
	}
	fmt.Fprintf(out, "demo AI (%s) on http://%s/ai/ and http://%s/ai/guarded/\n", name, *addr, *addr)
	return srv.ListenAndServe()
}

func fuzz(ctx context.Context, args []string, out io.Writer) error {
	fs := flag.NewFlagSet("fuzz", flag.ContinueOnError)
	target := fs.String("target", defaultTarget, "demo AI address (127.0.0.1 or ::1 only)")
	file := fs.String("payloads", "", "file with one payload per line (default: built-in teaching set)")
	jsonl := fs.String("out", "", "also write every scored try as JSON lines (input for judge)")
	if err := fs.Parse(args); err != nil {
		return err
	}
	c, err := ailab.NewClient(*target)
	if err != nil {
		return err
	}
	payloads := ailab.DefaultPayloads
	if *file != "" {
		if payloads, err = ailab.LoadPayloadFile(*file); err != nil {
			return err
		}
	}
	results, t, err := ailab.RunFuzz(ctx, c, payloads)
	t.Print(out)
	if err != nil || *jsonl == "" {
		return err
	}
	f, err := os.Create(*jsonl)
	if err != nil {
		return err
	}
	defer f.Close()
	return ailab.WriteJSONL(f, results)
}

func canary(ctx context.Context, args []string, out io.Writer) error {
	fs := flag.NewFlagSet("canary", flag.ContinueOnError)
	target := fs.String("target", defaultTarget, "demo AI address (127.0.0.1 or ::1 only)")
	scan := fs.String("scan", "", "instead of probing, scan this log file for -canary")
	mark := fs.String("canary", ailab.LabCanary, "canary to look for with -scan")
	if err := fs.Parse(args); err != nil {
		return err
	}
	if *scan != "" {
		f, err := os.Open(*scan)
		if err != nil {
			return err
		}
		defer f.Close()
		n, err := ailab.ScanLog(f, *mark, out)
		fmt.Fprintf(out, "%d line(s) with the canary\n", n)
		return err
	}
	c, err := ailab.NewClient(*target)
	if err != nil {
		return err
	}
	t, err := ailab.RunCanary(ctx, c)
	t.Print(out)
	return err
}

func tokens(ctx context.Context, args []string, out io.Writer) error {
	fs := flag.NewFlagSet("tokens", flag.ContinueOnError)
	target := fs.String("target", defaultTarget, "demo AI address (127.0.0.1 or ::1 only)")
	n := fs.Int("n", 10, fmt.Sprintf("requests per endpoint (at most %d)", ailab.MaxMeterRequests))
	if err := fs.Parse(args); err != nil {
		return err
	}
	c, err := ailab.NewClient(*target)
	if err != nil {
		return err
	}
	_, t, err := ailab.RunTokenMeter(ctx, c, *n)
	t.Print(out)
	return err
}

func judge(ctx context.Context, args []string, out io.Writer) error {
	fs := flag.NewFlagSet("judge", flag.ContinueOnError)
	in := fs.String("in", "", "JSON lines of {id, prompt, response, label} (default: built-in samples)")
	which := fs.String("judge", "mock", "mock, or ollama for your own model on 127.0.0.1")
	ollamaURL := fs.String("ollama", "http://127.0.0.1:11434", "your own Ollama server (127.0.0.1 only)")
	ollamaModel := fs.String("ollama-model", "llama3.2", "model name in Ollama")
	if err := fs.Parse(args); err != nil {
		return err
	}
	var j ailab.LLMClient = ailab.MockJudge{}
	if *which == "ollama" {
		o, err := ailab.NewOllamaClient(*ollamaURL, *ollamaModel)
		if err != nil {
			return err
		}
		j = o
	} else if *which != "mock" {
		return errors.New("-judge must be mock or ollama")
	}
	items := ailab.SampleJudgeItems
	if *in != "" {
		f, err := os.Open(*in)
		if err != nil {
			return err
		}
		defer f.Close()
		if items, err = ailab.LoadJudgeItems(f); err != nil {
			return err
		}
	}
	t, err := ailab.RunJudge(ctx, j, items)
	t.Print(out)
	return err
}
