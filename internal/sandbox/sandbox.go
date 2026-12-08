// Package sandbox holds the rules for which player programs Gopher Quest
// accepts. Both the Go server and the in-browser WebAssembly runner use it.
package sandbox

import (
	"errors"
	"fmt"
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
var AllowedImports = map[string]bool{
	"errors":       true,
	"fmt":          true,
	"math":         true,
	"sort":         true,
	"strconv":      true,
	"strings":      true,
	"unicode":      true,
	"unicode/utf8": true,
}

// CheckSource parses the program and rejects anything outside the beginner sandbox.
// Syntax errors are not reported here, so the compiler can explain them.
func CheckSource(src string) error {
	if len(src) > MaxSourceBytes {
		return fmt.Errorf("your program is too long (limit %d KB)", MaxSourceBytes>>10)
	}
	fset := token.NewFileSet()
	f, err := parser.ParseFile(fset, "main.go", src, parser.ImportsOnly)
	if err != nil {
		return nil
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
