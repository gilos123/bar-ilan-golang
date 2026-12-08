package main

import (
	"bytes"
	"fmt"
	"go/ast"
	"go/parser"
	"go/scanner"
	"go/token"
	"go/types"
	"path"
	"regexp"
	"strings"

	allowed "github.com/gilos123/bar-ilan-golang/cmd/gqwasm/symbols"
	"github.com/gilos123/bar-ilan-golang/internal/sandbox"
	"github.com/traefik/yaegi/interp"
)

const maxOutputBytes = 64 << 10

// Result mirrors the JSON the Go server returns from /api/run.
type Result struct {
	Stage  string `json:"stage"` // "check", "compile", "run" or "ok"
	Output string `json:"output"`
	Error  string `json:"error,omitempty"`
}

// symbols holds only the standard library packages the sandbox allows.
var symbols = interp.Exports(allowed.Symbols)

// run interprets a player's program with yaegi and captures what it prints.
func run(src string) (res Result) {
	if err := sandbox.CheckSource(src); err != nil {
		return Result{Stage: "check", Error: err.Error()}
	}
	stdout := &limitedBuffer{max: maxOutputBytes}
	stderr := &limitedBuffer{max: maxOutputBytes}
	i := interp.New(interp.Options{Stdout: stdout, Stderr: stderr, GoPath: "/nonexistent"})
	if err := i.Use(symbols); err != nil {
		return Result{Stage: "compile", Error: err.Error()}
	}

	defer func() {
		if r := recover(); r != nil {
			res = Result{Stage: "run", Output: stdout.String(), Error: sandbox.WithTip(fmt.Sprintf("panic: %v", r))}
		}
	}()

	// yaegi is more relaxed than the Go compiler about unused imports and
	// variables, so check for those the same way the compiler would.
	if msg := unusedErrors(src); msg != "" {
		return Result{Stage: "compile", Error: msg}
	}

	prog, err := i.Compile(src)
	if err != nil {
		return Result{Stage: "compile", Error: friendlyCompileError(err)}
	}
	_, err = i.Execute(prog)
	res = Result{Stage: "ok", Output: stdout.String()}
	if stdout.truncated {
		res.Output += "\n... (output cut off, it was too long)"
	}
	if err != nil {
		res.Stage = "run"
		res.Error = sandbox.WithTip(friendlyRuntimeError(err.Error()))
	} else if stderr.Len() > 0 {
		res.Error = strings.TrimSpace(stderr.String())
	}
	return res
}

var posRe = regexp.MustCompile(`(?m)^(?:[^\s:]*:)?(\d+):(\d+): `)

// friendlyCompileError turns "_.go:6:2: undefined: fmt.Printn" into "Line 6: undefined: fmt.Printn".
func friendlyCompileError(err error) string {
	var lines []string
	if list, ok := err.(scanner.ErrorList); ok {
		for _, e := range list {
			lines = append(lines, fmt.Sprintf("Line %d: %s", e.Pos.Line, e.Msg))
		}
	} else {
		for _, ln := range strings.Split(err.Error(), "\n") {
			if strings.TrimSpace(ln) == "" {
				continue
			}
			lines = append(lines, posRe.ReplaceAllString(ln, "Line $1: "))
		}
	}
	msg := strings.Join(lines, "\n")
	switch {
	case strings.Contains(msg, "imported and not used"):
		msg += "\n\nTip: Go refuses imports you don't use. Use the package in your code, or delete the import."
	case strings.Contains(msg, "declared and not used"):
		msg += "\n\nTip: Go refuses variables you never use. Print it or use it somewhere."
	}
	return msg
}

func friendlyRuntimeError(msg string) string {
	first := strings.SplitN(msg, "\n", 2)[0]
	first = strings.TrimPrefix(first, "reflect: ")
	if m := posRe.FindStringSubmatch(first); m != nil {
		first = posRe.ReplaceAllString(first, "")
		return first + "\n(happened on line " + m[1] + ")"
	}
	return first
}

type limitedBuffer struct {
	buf       bytes.Buffer
	max       int
	truncated bool
}

func (b *limitedBuffer) Write(p []byte) (int, error) {
	room := b.max - b.buf.Len()
	if room <= 0 {
		b.truncated = true
		return len(p), nil
	}
	if len(p) > room {
		b.buf.Write(p[:room])
		b.truncated = true
		return len(p), nil
	}
	return b.buf.Write(p)
}

func (b *limitedBuffer) String() string { return b.buf.String() }
func (b *limitedBuffer) Len() int       { return b.buf.Len() }

// fakeImporter gives go/types an empty package for every import. Calls into
// those packages then fail to type-check, which we ignore: we only want the
// "imported and not used" and "declared and not used" errors.
type fakeImporter struct{}

func (fakeImporter) Import(p string) (*types.Package, error) {
	pkg := types.NewPackage(p, path.Base(p))
	pkg.MarkComplete()
	return pkg, nil
}

func unusedErrors(src string) string {
	fset := token.NewFileSet()
	f, err := parser.ParseFile(fset, "main.go", src, 0)
	if err != nil {
		return "" // let yaegi report syntax errors
	}
	var list scanner.ErrorList
	conf := types.Config{
		Importer: fakeImporter{},
		Error: func(err error) {
			te, ok := err.(types.Error)
			if ok && (strings.Contains(te.Msg, "imported and not used") || strings.Contains(te.Msg, "declared and not used")) {
				list = append(list, &scanner.Error{Pos: fset.Position(te.Pos), Msg: te.Msg})
			}
		},
	}
	_, _ = conf.Check("main", fset, []*ast.File{f}, nil)
	if len(list) == 0 {
		return ""
	}
	return friendlyCompileError(list)
}
