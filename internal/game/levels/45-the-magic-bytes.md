---
id: 45
title: The Magic Bytes
concept: Checking file types with bytes
---

# Story

A file called invoice.pdf arrived at the Citadel. But a name can lie! Gofi checks the first bytes of each file, which tell its real type, and writes a short report of the files that need a closer look.

# Lesson

Most file types start with fixed "magic bytes":

- PNG images start with `0x89 P N G`.
- PDFs start with `%PDF`.
- Windows programs start with `MZ`.
- ZIP archives start with `PK` and the bytes 3 and 4.

A `[]byte` is a slice of bytes. `bytes.HasPrefix(data, start)` works like `strings.HasPrefix`, but for bytes.

```go
data := []byte("%PDF-1.7")
fmt.Println(bytes.HasPrefix(data, []byte("%PDF"))) // true
```

# Task

Finish `realKind`:

1. Loop over `magic`.
2. Return `m.kind` for the first one whose `start` is a prefix of `data`.

Then:

3. Add a rule to `magic` for ZIP files: `zip` starts with `[]byte{'P', 'K', 3, 4}`.
4. In `main`, when the kind is `unknown`, print `<name> has no known magic bytes` instead of a warning.
5. Count the warnings and print `Warnings:` and the count after the loop.

# Hint

```go
for _, m := range magic {
	if bytes.HasPrefix(data, m.start) {
		return m.kind
	}
}
return "unknown"
```

The new rule: `{"zip", []byte{'P', 'K', 3, 4}},`

```go
kind := realKind(f.data)
if kind == "unknown" {
	fmt.Println(f.name, "has no known magic bytes")
} else if strings.HasSuffix(f.name, "."+kind) {
	fmt.Println(f.name, "looks right")
} else {
	fmt.Println(f.name, "is really:", kind, "- warning!")
	warnings++
}
```

# Starter

```go
package main

import (
	"bytes"
	"fmt"
	"strings"
)

type file struct {
	name string
	data []byte
}

var magic = []struct {
	kind  string
	start []byte
}{
	{"png", []byte{0x89, 'P', 'N', 'G'}},
	{"pdf", []byte("%PDF")},
	{"exe", []byte("MZ")},
	// Step 3: add the zip rule here
}

func realKind(data []byte) string {
	// Step 1: loop over magic
	// Step 2: return m.kind when data starts with m.start
	_ = bytes.HasPrefix
	return "unknown"
}

func main() {
	files := []file{
		{"gofi.png", []byte{0x89, 'P', 'N', 'G', 0x0d, 0x0a}},
		{"report.pdf", []byte("%PDF-1.7 ...")},
		{"invoice.pdf", []byte("MZ\x90\x00 ...")},
		{"photos.zip", []byte{'P', 'K', 3, 4, 20, 0}},
		{"readme.txt", []byte("hello lab")},
	}
	warnings := 0
	for _, f := range files {
		kind := realKind(f.data)
		// Step 4: say when a file has no known magic bytes
		if strings.HasSuffix(f.name, "."+kind) {
			fmt.Println(f.name, "looks right")
		} else {
			fmt.Println(f.name, "is really:", kind, "- warning!")
			// Step 5: count the warning
		}
	}
	_ = warnings // you can delete this line
}
```

# Solution

```go
package main

import (
	"bytes"
	"fmt"
	"strings"
)

type file struct {
	name string
	data []byte
}

var magic = []struct {
	kind  string
	start []byte
}{
	{"png", []byte{0x89, 'P', 'N', 'G'}},
	{"pdf", []byte("%PDF")},
	{"exe", []byte("MZ")},
	{"zip", []byte{'P', 'K', 3, 4}},
}

func realKind(data []byte) string {
	for _, m := range magic {
		if bytes.HasPrefix(data, m.start) {
			return m.kind
		}
	}
	return "unknown"
}

func main() {
	files := []file{
		{"gofi.png", []byte{0x89, 'P', 'N', 'G', 0x0d, 0x0a}},
		{"report.pdf", []byte("%PDF-1.7 ...")},
		{"invoice.pdf", []byte("MZ\x90\x00 ...")},
		{"photos.zip", []byte{'P', 'K', 3, 4, 20, 0}},
		{"readme.txt", []byte("hello lab")},
	}
	warnings := 0
	for _, f := range files {
		kind := realKind(f.data)
		if kind == "unknown" {
			fmt.Println(f.name, "has no known magic bytes")
		} else if strings.HasSuffix(f.name, "."+kind) {
			fmt.Println(f.name, "looks right")
		} else {
			fmt.Println(f.name, "is really:", kind, "- warning!")
			warnings++
		}
	}
	fmt.Println("Warnings:", warnings)
}
```

# Expected

```text
gofi.png looks right
report.pdf looks right
invoice.pdf is really: exe - warning!
photos.zip looks right
readme.txt has no known magic bytes
Warnings: 1
```
