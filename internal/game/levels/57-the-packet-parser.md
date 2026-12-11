---
id: 57
title: The Packet Parser
concept: Binary headers with encoding/binary and encoding/hex
---

# Story

The lab's toy "GQ" protocol sends messages as raw bytes. Each one starts with a 4-byte header: 2 bytes for the message type, then 2 bytes for the body length. A fuzzer found that one message claims a body longer than the bytes that really arrived. A careless parser would read past the end and crash. Gofi's parser checks first.

# Lesson

Network tools often see bytes written as hex, two characters per byte:

- `hex.DecodeString("0001")` turns hex text into the bytes `[0 1]`.
- `binary.BigEndian.Uint16(b)` reads the first 2 bytes of `b` as one number, biggest byte first.
- Always check a length from the network against `len(data)` before you slice.

```go
b, _ := hex.DecodeString("0102")
fmt.Println(b)                          // [1 2]
fmt.Println(binary.BigEndian.Uint16(b)) // 258 (1*256 + 2)
```

# Task

Finish `parse`:

1. Turn the hex text into bytes with `hex.DecodeString`. On an error return `"not hex"`.
2. If there are fewer than 4 bytes, return `"too short"`.
3. Read the type from bytes 0-1 and the length from bytes 2-3 with `binary.BigEndian.Uint16`.
4. If `4+length` is more than `len(data)`, return `"length lies"`.
5. If the type is not 1 or 2 (the only types the lab knows), return `"unknown type"` and the number, like `unknown type 9`.
6. Otherwise return the type and the body, like `type 1 body "hi"`.

# Hint

```go
data, err := hex.DecodeString(msg)
if err != nil {
	return "not hex"
}
if len(data) < 4 {
	return "too short"
}
kind := binary.BigEndian.Uint16(data[0:2])
size := int(binary.BigEndian.Uint16(data[2:4]))
if 4+size > len(data) {
	return "length lies"
}
if kind != 1 && kind != 2 {
	return fmt.Sprintf("unknown type %d", kind)
}
return fmt.Sprintf("type %d body %q", kind, data[4:4+size])
```

# Starter

```go
package main

import (
	"encoding/binary"
	"encoding/hex"
	"fmt"
)

func parse(msg string) string {
	// Step 1: decode the hex text
	// Step 2: check there are at least 4 bytes
	// Step 3: read the type and the length
	// Step 4: check the length against the real bytes
	// Step 5: refuse unknown types
	// Step 6: return the type and body
	_ = hex.DecodeString // you can delete this line
	_ = binary.BigEndian // and this one
	return "type 0 body \"\""
}

func main() {
	msgs := []string{
		"000100026869",
		"00020003676f21",
		"0001",
		"00020010414243",
		"00090000",
		"zz",
	}
	for _, m := range msgs {
		fmt.Println(parse(m))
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

func parse(msg string) string {
	data, err := hex.DecodeString(msg)
	if err != nil {
		return "not hex"
	}
	if len(data) < 4 {
		return "too short"
	}
	kind := binary.BigEndian.Uint16(data[0:2])
	size := int(binary.BigEndian.Uint16(data[2:4]))
	if 4+size > len(data) {
		return "length lies"
	}
	if kind != 1 && kind != 2 {
		return fmt.Sprintf("unknown type %d", kind)
	}
	return fmt.Sprintf("type %d body %q", kind, data[4:4+size])
}

func main() {
	msgs := []string{
		"000100026869",
		"00020003676f21",
		"0001",
		"00020010414243",
		"00090000",
		"zz",
	}
	for _, m := range msgs {
		fmt.Println(parse(m))
	}
}
```

# Expected

```text
type 1 body "hi"
type 2 body "go!"
too short
length lies
unknown type 9
not hex
```
