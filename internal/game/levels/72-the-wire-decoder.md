---
id: 72
title: The Wire Decoder
concept: Reading Protocol Buffers bytes with binary.Uvarint
---

# Story

The lab's gRPC service talks in Protocol Buffers: compact binary messages. Gofi caught two request bodies but has no file that says what the fields mean. Every field still starts with its number and its type, so Gofi writes a decoder that walks the bytes and stops when a length lies.

# Lesson

Protobuf numbers are varints: 7 bits per byte, and a high bit that says "more bytes follow". `binary.Uvarint` reads one and says how many bytes it used:

```go
v, n := binary.Uvarint([]byte{0x96, 0x01})
fmt.Println(v, n) // 150 2
```

Every field starts with a varint key. `key >> 3` is the field number and `key & 7` is the wire type:

- wire type 0: a number (a varint) follows.
- wire type 2: a length follows, then that many bytes. They may be text or a whole nested message.

A careful decoder checks the length against what is left, just like level 57. To guess "message or text", try to decode the bytes quietly first.
Text like `gofi` almost never parses as a valid message.

# Task

Finish `decode`:

1. Read the key with `binary.Uvarint`. If `n <= 0`, return `errors.New("bad field key")`. Move past it and split the key into `field` and `wire`.
2. For wire type `0`, read the number, move past it, and when `show` is true print `"field 1: number 150"` style (start with `indent`).
3. For wire type `2`, read the length. If it is bigger than what is left, return `"field 2 says 80 bytes but only 2 are left"` with `fmt.Errorf`. Otherwise cut the value off the front of `b`.
4. When `show` is true, try `decode(v, "", false)`. If it works, print `"field 4: message"` and decode it again with `indent + "  "` and `true`. If not, print `"field 2: text "` and the value with `%q`.
5. For any other wire type, return `fmt.Errorf("unknown wire type %d", wire)`.

# Hint

```go
key, n := binary.Uvarint(b)
if n <= 0 {
	return errors.New("bad field key")
}
b = b[n:]
field, wire := key>>3, key&7
switch wire {
case 0:
	v, n := binary.Uvarint(b)
	if n <= 0 {
		return errors.New("bad number")
	}
	b = b[n:]
	if show {
		fmt.Printf("%sfield %d: number %d\n", indent, field, v)
	}
case 2:
	size, n := binary.Uvarint(b)
	if n <= 0 {
		return errors.New("bad length")
	}
	b = b[n:]
	if size > uint64(len(b)) {
		return fmt.Errorf("field %d says %d bytes but only %d are left", field, size, len(b))
	}
	v := b[:size]
	b = b[size:]
	if !show {
		continue
	}
	if decode(v, "", false) == nil {
		fmt.Printf("%sfield %d: message\n", indent, field)
		decode(v, indent+"  ", true)
	} else {
		fmt.Printf("%sfield %d: text %q\n", indent, field, v)
	}
default:
	return fmt.Errorf("unknown wire type %d", wire)
}
```

# Starter

```go
package main

import (
	"encoding/binary"
	"encoding/hex"
	"errors"
	"fmt"
)

// decode walks a Protocol Buffers message without its .proto file.
// With show set to false it only checks that the bytes are a valid message.
func decode(b []byte, indent string, show bool) error {
	for len(b) > 0 {
		// Step 1: read the key, split it into field number and wire type
		// Step 2: wire type 0 is a number
		// Step 3: wire type 2 is a length, then bytes; check the length
		// Step 4: print the bytes as a nested message or as text
		// Step 5: refuse any other wire type
		_, _ = binary.Uvarint, errors.New // you can delete this line
		fmt.Printf("%s%d bytes left\n", indent, len(b))
		return nil
	}
	return nil
}

func main() {
	captured := []string{
		"0896011204676f6669180122070a054861696661",
		"080712506869",
	}
	for _, h := range captured {
		b, err := hex.DecodeString(h)
		if err != nil {
			fmt.Println("not hex")
			continue
		}
		fmt.Println("message:")
		if err := decode(b, "  ", true); err != nil {
			fmt.Println("  stopped:", err)
		}
	}
}
```

# Solution

```go
package main

import (
	"encoding/binary"
	"encoding/hex"
	"errors"
	"fmt"
)

// decode walks a Protocol Buffers message without its .proto file.
// With show set to false it only checks that the bytes are a valid message.
func decode(b []byte, indent string, show bool) error {
	for len(b) > 0 {
		key, n := binary.Uvarint(b)
		if n <= 0 {
			return errors.New("bad field key")
		}
		b = b[n:]
		field, wire := key>>3, key&7
		switch wire {
		case 0:
			v, n := binary.Uvarint(b)
			if n <= 0 {
				return errors.New("bad number")
			}
			b = b[n:]
			if show {
				fmt.Printf("%sfield %d: number %d\n", indent, field, v)
			}
		case 2:
			size, n := binary.Uvarint(b)
			if n <= 0 {
				return errors.New("bad length")
			}
			b = b[n:]
			if size > uint64(len(b)) {
				return fmt.Errorf("field %d says %d bytes but only %d are left", field, size, len(b))
			}
			v := b[:size]
			b = b[size:]
			if !show {
				continue
			}
			if decode(v, "", false) == nil {
				fmt.Printf("%sfield %d: message\n", indent, field)
				decode(v, indent+"  ", true)
			} else {
				fmt.Printf("%sfield %d: text %q\n", indent, field, v)
			}
		default:
			return fmt.Errorf("unknown wire type %d", wire)
		}
	}
	return nil
}

func main() {
	captured := []string{
		"0896011204676f6669180122070a054861696661",
		"080712506869",
	}
	for _, h := range captured {
		b, err := hex.DecodeString(h)
		if err != nil {
			fmt.Println("not hex")
			continue
		}
		fmt.Println("message:")
		if err := decode(b, "  ", true); err != nil {
			fmt.Println("  stopped:", err)
		}
	}
}
```

# Expected

```text
message:
  field 1: number 150
  field 2: text "gofi"
  field 3: number 1
  field 4: message
    field 1: text "Haifa"
message:
  field 1: number 7
  stopped: field 2 says 80 bytes but only 2 are left
```
