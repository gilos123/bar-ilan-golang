---
id: 73
title: The Frame Reader
concept: WebSocket frames: bit masks, extended length and unmasking
---

# Story

The lab chat uses WebSockets: one connection stays open and both sides send small frames. Gofi's analyzer checks where each connection comes from, refuses frames that break the rules or are too big, and unmasks the rest to show what was said.

# Lesson

A WebSocket frame starts with two bytes of header:

- Byte 0: the top bit is FIN (the last piece of a message), the low 4 bits are the opcode (`1` text, `2` binary, `8` close, `9` ping, `10` pong).
- Byte 1: the top bit says the payload is masked. The low 7 bits are the length.
- A length of `126` means "the real length is in the next 2 bytes", and `127` means "in the next 8 bytes".

`&` keeps only the bits you ask for:

```go
b0 := byte(0x81)
fmt.Println(b0&0x80 != 0) // true: FIN is set
fmt.Println(b0 & 0x0F)    // 1: a text frame
```

Browsers must mask every frame with a 4-byte key: payload byte `i` is XORed (`^`) with `key[i%4]`. XOR the same key again to get the text back.
A server that reads a frame's length before checking it against a limit can be made to wait for, or store, huge messages.

# Task

1. In `readFrame`, read `fin` and `op` from byte 0, and `masked` and `size` from byte 1. `rest` is everything after those two bytes.
2. If `size` is `126`, read the real size from the next 2 bytes with `binary.BigEndian.Uint16` and move `rest` past them. If it is `127`, return `"refused: 64-bit length"`.
3. Refuse, in this order: an opcode not in `opcodes` (`"refused: reserved opcode 3"`), a frame that is not masked (`"refused: client frame not masked"`), and a size over `limit` (`"refused: too big (300 bytes)"`).
4. If fewer than `4 + size` bytes are left, return `"refused: too short"`. Take the 4-byte key, then unmask each payload byte with `^ key[i%4]`.
5. Return the opcode name and the payload with `%q`, like `text "hi gofi"`, and add `" (more to come)"` when FIN is not set.
6. In `main`, print `"refused"` for a handshake whose origin is not `allowed`, instead of `"ok"`.

# Hint

```go
// Steps 1-5, in readFrame:
fin := b[0]&0x80 != 0
op := b[0] & 0x0F
masked := b[1]&0x80 != 0
size := int(b[1] & 0x7F)
rest := b[2:]
if size == 126 {
	if len(rest) < 2 {
		return "refused: too short"
	}
	size = int(binary.BigEndian.Uint16(rest))
	rest = rest[2:]
} else if size == 127 {
	return "refused: 64-bit length"
}
name, known := opcodes[op]
if !known {
	return fmt.Sprintf("refused: reserved opcode %d", op)
}
if !masked {
	return "refused: client frame not masked"
}
if size > limit {
	return fmt.Sprintf("refused: too big (%d bytes)", size)
}
if len(rest) < 4+size {
	return "refused: too short"
}
key := rest[:4]
payload := make([]byte, size)
for i := range payload {
	payload[i] = rest[4+i] ^ key[i%4]
}
out := fmt.Sprintf("%s %q", name, payload)
if !fin {
	out += " (more to come)"
}
return out

// Step 6, in main:
if origin != allowed {
	fmt.Println("handshake from", origin+": refused")
} else {
	fmt.Println("handshake from", origin+": ok")
}
```

# Starter

```go
package main

import (
	"encoding/binary"
	"encoding/hex"
	"fmt"
)

const limit = 64 // the biggest message the lab chat accepts, in bytes

var opcodes = map[byte]string{0: "more", 1: "text", 2: "binary", 8: "close", 9: "ping", 10: "pong"}

// readFrame reads one WebSocket frame that a browser sent to the server.
func readFrame(b []byte) string {
	if len(b) < 2 {
		return "refused: too short"
	}
	// Step 1: read FIN, the opcode, the mask bit and the length
	// Step 2: read a 2-byte length, refuse an 8-byte one
	// Step 3: refuse unknown opcodes, unmasked frames and big frames
	// Step 4: unmask the payload
	// Step 5: name the frame and show the payload
	_ = binary.BigEndian // you can delete this line
	return "?"
}

func main() {
	// The Origin header of each new connection comes first.
	allowed := "http://127.0.0.1:3000"
	for _, origin := range []string{"http://127.0.0.1:3000", "http://gq-test.invalid"} {
		// Step 6: refuse a handshake from any other origin
		_ = allowed // you can delete this line
		fmt.Println("handshake from", origin+": ok")
	}
	frames := []string{
		"818701020304696b23636e646a",
		"01840102030476636a70",
		"81076e6f206d61736b",
		"898401020304716b6d63",
		"8381010203043e",
		"82fe012c01020304",
	}
	for _, h := range frames {
		b, _ := hex.DecodeString(h)
		fmt.Println(readFrame(b))
	}
}
```

# Solution

```go
package main

import (
	"encoding/binary"
	"encoding/hex"
	"fmt"
)

const limit = 64 // the biggest message the lab chat accepts, in bytes

var opcodes = map[byte]string{0: "more", 1: "text", 2: "binary", 8: "close", 9: "ping", 10: "pong"}

// readFrame reads one WebSocket frame that a browser sent to the server.
func readFrame(b []byte) string {
	if len(b) < 2 {
		return "refused: too short"
	}
	fin := b[0]&0x80 != 0
	op := b[0] & 0x0F
	masked := b[1]&0x80 != 0
	size := int(b[1] & 0x7F)
	rest := b[2:]
	if size == 126 {
		if len(rest) < 2 {
			return "refused: too short"
		}
		size = int(binary.BigEndian.Uint16(rest))
		rest = rest[2:]
	} else if size == 127 {
		return "refused: 64-bit length"
	}
	name, known := opcodes[op]
	if !known {
		return fmt.Sprintf("refused: reserved opcode %d", op)
	}
	if !masked {
		return "refused: client frame not masked"
	}
	if size > limit {
		return fmt.Sprintf("refused: too big (%d bytes)", size)
	}
	if len(rest) < 4+size {
		return "refused: too short"
	}
	key := rest[:4]
	payload := make([]byte, size)
	for i := range payload {
		payload[i] = rest[4+i] ^ key[i%4]
	}
	out := fmt.Sprintf("%s %q", name, payload)
	if !fin {
		out += " (more to come)"
	}
	return out
}

func main() {
	// The Origin header of each new connection comes first.
	allowed := "http://127.0.0.1:3000"
	for _, origin := range []string{"http://127.0.0.1:3000", "http://gq-test.invalid"} {
		if origin != allowed {
			fmt.Println("handshake from", origin+": refused")
		} else {
			fmt.Println("handshake from", origin+": ok")
		}
	}
	frames := []string{
		"818701020304696b23636e646a",
		"01840102030476636a70",
		"81076e6f206d61736b",
		"898401020304716b6d63",
		"8381010203043e",
		"82fe012c01020304",
	}
	for _, h := range frames {
		b, _ := hex.DecodeString(h)
		fmt.Println(readFrame(b))
	}
}
```

# Expected

```text
handshake from http://127.0.0.1:3000: ok
handshake from http://gq-test.invalid: refused
text "hi gofi"
text "wait" (more to come)
refused: client frame not masked
ping "ping"
refused: reserved opcode 3
refused: too big (300 bytes)
```
