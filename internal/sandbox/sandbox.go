// Package sandbox holds the rules for which player programs Gopher Quest
// accepts. Both the Go server and the in-browser WebAssembly runner use it.
package sandbox

import (
	"errors"
	"fmt"
	"go/ast"
	"go/parser"
	"go/token"
	"sort"
	"strconv"
	"strings"
)

// MaxSourceBytes is the largest program a player may submit.
const MaxSourceBytes = 64 << 10

// AllowedImports is the set of standard library packages a player may use.
// Anything that touches the file system, network or other processes is left out.
// The list must work both with the real Go toolchain and with the yaegi
// interpreter used in the browser build (which lacks parts of slices and maps).
//
// bytes, crypto/sha256 and net/netip were added for the security levels
// (34-45). They only work on values in memory: bytes handles byte slices,
// crypto/sha256 computes hashes, and net/netip parses and compares IP
// addresses without opening any connection (unlike the net package).
//
// context, encoding/base64, encoding/binary, encoding/hex, encoding/json,
// net/url, regexp and sync were added for the library levels (56-63). The
// encoding packages, net/url and regexp only turn bytes and text into values
// and back; net/url parses and builds URL strings and cannot open a
// connection (that is net/http, which stays out). sync and context only
// coordinate goroutines inside the program.
var AllowedImports = map[string]bool{
	"bytes":           true,
	"context":         true,
	"crypto/sha256":   true,
	"encoding/base64": true,
	"encoding/binary": true,
	"encoding/hex":    true,
	"encoding/json":   true,
	"errors":          true,
	"fmt":             true,
	"math":            true,
	"net/netip":       true,
	"net/url":         true,
	"regexp":          true,
	"sort":            true,
	"strconv":         true,
	"strings":         true,
	"sync":            true,
	"unicode":         true,
	"unicode/utf8":    true,
}

// CheckSource parses the program and rejects anything outside the beginner sandbox.
// Syntax errors are not reported here, so the compiler can explain them.
//
// It only reads the import list: without "os", "net", "syscall" or "unsafe"
// a program has no way to reach files, the network or other processes.
func CheckSource(src string) error {
	if len(src) > MaxSourceBytes {
		return fmt.Errorf("your program is too long (limit %d KB)", MaxSourceBytes>>10)
	}
	fset := token.NewFileSet()
	f, err := parser.ParseFile(fset, "main.go", src, parser.ImportsOnly)
	if err != nil {
		return nil // a syntax error: let the compiler explain it
	}
	if f.Name.Name != "main" {
		return errors.New("the first line must be: package main")
	}
	for _, imp := range f.Imports {
		path, _ := strconv.Unquote(imp.Path.Value)
		if path == "C" {
			return errors.New("cgo is not available in Gopher Quest")
		}
		if !AllowedImports[path] {
			return fmt.Errorf("the package %q is not available in Gopher Quest. You can use: %s", path, AllowedList())
		}
	}
	return nil
}

// AllowedList returns the allowed packages as a sorted, comma separated list.
func AllowedList() string {
	names := make([]string, 0, len(AllowedImports))
	for k := range AllowedImports {
		names = append(names, k)
	}
	sort.Strings(names)
	return strings.Join(names, ", ")
}

// MissingMain is the message both runners give when a program has no main
// function. The real compiler would say "function main is undeclared in the
// main package", which is hard to read for a beginner.
const MissingMain = "Your program has no func main(). Go starts every program by running main, so add one:\n\nfunc main() {\n\t// your code here\n}"

// HasMain reports whether src declares a plain func main(). Programs that do
// not parse count as having one, so the compiler can report the syntax error.
func HasMain(src string) bool {
	f, err := parser.ParseFile(token.NewFileSet(), "main.go", src, parser.SkipObjectResolution)
	if err != nil {
		return true
	}
	for _, d := range f.Decls {
		if fn, ok := d.(*ast.FuncDecl); ok && fn.Recv == nil && fn.Name.Name == "main" {
			return true
		}
	}
	return false
}
