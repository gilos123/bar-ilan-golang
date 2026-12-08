package main

import (
	"bytes"
	"errors"
	"fmt"
	"go/ast"
	"go/parser"
	"go/scanner"
	"go/token"
	"go/types"
	"io"
	"path"
	"reflect"
	"regexp"
	"sort"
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
	if !sandbox.HasMain(src) {
		return Result{Stage: "compile", Error: sandbox.MissingMain}
	}
	stdout := &limitedBuffer{max: maxOutputBytes}
	stderr := &limitedBuffer{max: maxOutputBytes}
	i := interp.New(interp.Options{Stdout: stdout, Stderr: stderr, GoPath: "/nonexistent"})
	if err := i.Use(symbols); err != nil {
		return Result{Stage: "compile", Error: err.Error()}
	}
	if err := i.Use(debugPackage); err != nil {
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

	// yaegi prints the built-in println to stdout, but real Go prints it to
	// stderr. Send it to stderr here too, so it can't spoil the level's output.
	debugOut = stderr
	prog, err := i.Compile(redirectBuiltinPrint(src))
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
		msg := friendlyRuntimeError(err.Error())
		var p interp.Panic
		if errors.As(err, &p) {
			// Match the server, which prints "panic: ..." like real Go does.
			msg = "panic: " + msg
		}
		res.Error = sandbox.WithTip(msg)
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

// friendlyRuntimeError keeps the first line of a runtime error and words it
// the way the real Go runtime would, so both runners show the same message.
func friendlyRuntimeError(msg string) string {
	first := strings.SplitN(msg, "\n", 2)[0]
	first = strings.TrimPrefix(first, "reflect: ")
	switch {
	case strings.Contains(first, "on zero Value"), strings.Contains(first, "nil pointer"):
		// yaegi reaches through reflection, so a nil pointer shows up as a
		// "zero Value" error instead of Go's usual message.
		first = "runtime error: invalid memory address or nil pointer dereference"
	case first == "slice index out of range":
		first = "runtime error: index out of range"
	}
	if m := posRe.FindStringSubmatch(first); m != nil {
		first = posRe.ReplaceAllString(first, "")
		return first + "\n(happened on line " + m[1] + ")"
	}
	return first
}

// limitedBuffer stops collecting after max bytes, so a program that prints in
// an endless loop can't fill up the browser's memory.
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

// unusedErrors type-checks src the way the Go compiler does and returns only
// its "imported and not used" and "declared and not used" errors, made friendly.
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

// debugOut is where the built-in print and println write. run points it at the
// program's stderr buffer before each run (the browser runs one program at a time).
var debugOut io.Writer = io.Discard

// debugPackage stands in for the built-in print and println, see redirectBuiltinPrint.
var debugPackage = map[string]map[string]reflect.Value{
	"gqdebug/gqdebug": {
		"Print": reflect.ValueOf(func(args ...any) {
			for _, a := range args {
				fmt.Fprint(debugOut, a)
			}
		}),
		"Println": reflect.ValueOf(func(args ...any) {
			for i, a := range args {
				if i > 0 {
					fmt.Fprint(debugOut, " ")
				}
				fmt.Fprint(debugOut, a)
			}
			fmt.Fprintln(debugOut)
		}),
	},
}

// redirectBuiltinPrint rewrites calls to the built-in print and println into
// calls to the gqdebug package, which writes to stderr like real Go does.
// The extra import goes on the "package main" line, so line numbers in error
// messages stay the same. Programs that don't use print or println are
// returned unchanged.
func redirectBuiltinPrint(src string) string {
	fset := token.NewFileSet()
	f, err := parser.ParseFile(fset, "main.go", src, 0)
	if err != nil {
		return src
	}
	info := &types.Info{Uses: map[*ast.Ident]types.Object{}}
	conf := types.Config{Importer: fakeImporter{}, Error: func(error) {}}
	_, _ = conf.Check("main", fset, []*ast.File{f}, info)

	// Find every use of the built-ins (a variable the player named println
	// is not a built-in and is left alone).
	var at []int
	for id, obj := range info.Uses {
		if b, ok := obj.(*types.Builtin); ok && (b.Name() == "print" || b.Name() == "println") {
			at = append(at, fset.Position(id.Pos()).Offset)
		}
	}
	if len(at) == 0 {
		return src
	}
	sort.Ints(at)

	var out strings.Builder
	pkgEnd := fset.Position(f.Name.End()).Offset
	last := 0
	for _, off := range at {
		out.WriteString(src[last:off])
		name := "Print"
		if strings.HasPrefix(src[off:], "println") {
			name = "Println"
		}
		out.WriteString("__gqdebug." + name)
		last = off + len(strings.ToLower(name))
	}
	out.WriteString(src[last:])
	// Every print call comes after the package clause, so pkgEnd still
	// points at the end of "package main" in the rewritten text.
	body := out.String()
	return body[:pkgEnd] + `; import __gqdebug "gqdebug"` + body[pkgEnd:]
}
