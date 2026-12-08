// Package symbols exposes only the standard library packages that players may
// import, so the WebAssembly runner does not link the whole standard library.
// Keep the list in sync with internal/sandbox.AllowedImports.
package symbols

import "reflect"

//go:generate go run github.com/traefik/yaegi/cmd/yaegi@v0.16.3 extract -name symbols bytes crypto/sha256 errors fmt math net/netip sort strconv strings unicode unicode/utf8

// Symbols maps "path/name" to the exported values of each allowed package.
var Symbols = map[string]map[string]reflect.Value{}
