---
id: 52
title: The Model Seal
concept: Checking model files before use
---

# Story

New brains for Bolt arrived from the workshop's model shelf. But one file was changed on the way, and it hides a backdoor! Another file nobody has ever checked. Gofi checks each file's seal before Bolt loads it.

# Lesson

An AI model is a big file of numbers. If someone swaps or changes it, the model can behave badly on purpose. This is a **supply chain** attack.

- Write down the SHA-256 hash of each trusted file once (this is "pinning").
- Before using a file, hash it again and compare. Even one changed byte gives a new hash.
- `fmt.Sprintf("%x", sum)` turns the hash into hex text you can compare.
- A file with no pinned hash at all is not trusted either: nobody has checked it yet.

```go
sum := sha256.Sum256([]byte("hi"))
fmt.Println(fmt.Sprintf("%x", sum)[:8]) // 8f434346
```

Also prefer safe model formats: some old formats can run code when they are loaded.

# Task

In the loop:

1. Look up `pinned[f.name]` with the two-value form. If there is no pinned hash, print `UNKNOWN` and the name, and `continue`.
2. Hash `f.data` with `sha256.Sum256` and turn it into hex text with `fmt.Sprintf("%x", ...)`.
3. If it equals the pinned hash, print `OK` and the name, and add one to `safe`. Otherwise print `TAMPERED` and the name.
4. After the loop, print `Safe to load:`, `safe`, `of` and the number of files.

# Hint

```go
want, ok := pinned[f.name]
if !ok {
	fmt.Println("UNKNOWN", f.name)
	continue
}
got := fmt.Sprintf("%x", sha256.Sum256(f.data))
if got == want {
	fmt.Println("OK", f.name)
	safe++
} else {
	fmt.Println("TAMPERED", f.name)
}
```

```go
fmt.Println("Safe to load:", safe, "of", len(files))
```

# Starter

```go
package main

import (
	"crypto/sha256"
	"fmt"
)

type modelFile struct {
	name string
	data []byte
}

// pinned holds the hashes written down when the files were trusted.
var pinned = map[string]string{
	"helper.model":     "c7c6f00989c3b3691fdf4fe35e6ca97abb69d3686ae54d6a65949e6adf9a5dcc",
	"carrot-bot.model": "b2ab84e0d5438cda6500c410b7acb1981726169722a0a090e8c652b2a4cb96a3",
}

func main() {
	files := []modelFile{
		{"helper.model", []byte("weights:helper v2")},
		{"carrot-bot.model", []byte("weights:carrot-bot v1 + backdoor")},
		{"mystery.model", []byte("weights:who knows")},
	}
	safe := 0
	for _, f := range files {
		// Step 1: print UNKNOWN for a file with no pinned hash, and continue
		// Step 2: hash f.data and turn it into hex text
		// Step 3: print OK (and count it) or TAMPERED with the file name
		_ = f
	}
	// Step 4: print how many files are safe to load
	_ = sha256.Sum256 // you can delete this line
	_ = fmt.Sprintf   // and this one
	_ = safe          // and this one
}
```

# Solution

```go
package main

import (
	"crypto/sha256"
	"fmt"
)

type modelFile struct {
	name string
	data []byte
}

// pinned holds the hashes written down when the files were trusted.
var pinned = map[string]string{
	"helper.model":     "c7c6f00989c3b3691fdf4fe35e6ca97abb69d3686ae54d6a65949e6adf9a5dcc",
	"carrot-bot.model": "b2ab84e0d5438cda6500c410b7acb1981726169722a0a090e8c652b2a4cb96a3",
}

func main() {
	files := []modelFile{
		{"helper.model", []byte("weights:helper v2")},
		{"carrot-bot.model", []byte("weights:carrot-bot v1 + backdoor")},
		{"mystery.model", []byte("weights:who knows")},
	}
	safe := 0
	for _, f := range files {
		want, ok := pinned[f.name]
		if !ok {
			fmt.Println("UNKNOWN", f.name)
			continue
		}
		got := fmt.Sprintf("%x", sha256.Sum256(f.data))
		if got == want {
			fmt.Println("OK", f.name)
			safe++
		} else {
			fmt.Println("TAMPERED", f.name)
		}
	}
	fmt.Println("Safe to load:", safe, "of", len(files))
}
```

# Expected

```text
OK helper.model
TAMPERED carrot-bot.model
UNKNOWN mystery.model
Safe to load: 1 of 3
```
