// Command genlevels writes the public level data (no solutions) as JSON, for
// the static GitHub Pages build that has no Go server behind it.
package main

import (
	"encoding/json"
	"flag"
	"log"
	"os"

	"github.com/gilos123/bar-ilan-golang/internal/game"
)

func main() {
	out := flag.String("o", "levels.json", "file to write")
	flag.Parse()
	b, err := json.Marshal(game.Public())
	if err != nil {
		log.Fatal(err)
	}
	if err := os.WriteFile(*out, b, 0o644); err != nil {
		log.Fatal(err)
	}
}
