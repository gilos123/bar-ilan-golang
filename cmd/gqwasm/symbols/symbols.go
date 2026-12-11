// Package symbols exposes only the standard library packages that players may
// import, so the WebAssembly runner does not link the whole standard library.
// Keep the list in sync with internal/sandbox.AllowedImports.
package symbols

import "reflect"

//go:generate go run github.com/traefik/yaegi/cmd/yaegi@v0.16.3 extract -name symbols bytes context crypto/sha256 encoding/base64 encoding/binary encoding/hex encoding/json errors fmt math net/netip net/url regexp sort strconv strings sync unicode unicode/utf8

// Symbols maps "path/name" to the exported values of each allowed package.
var Symbols = map[string]map[string]reflect.Value{}
