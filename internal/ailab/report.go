package ailab

import (
	"context"
	"fmt"
	"io"
	"strings"
	"text/tabwriter"
)

// Table is a small report: a title, column names and rows. Every tool returns
// one per endpoint, so the open and guarded results print side by side.
type Table struct {
	Title string     `json:"title"`
	Cols  []string   `json:"cols"`
	Rows  [][]string `json:"rows"`
	Notes []string   `json:"notes,omitempty"`
}

// Add appends a row.
func (t *Table) Add(cells ...any) {
	row := make([]string, len(cells))
	for i, c := range cells {
		row[i] = fmt.Sprint(c)
	}
	t.Rows = append(t.Rows, row)
}

// Print writes the table as aligned text.
func (t Table) Print(w io.Writer) {
	fmt.Fprintf(w, "\n== %s\n", t.Title)
	tw := tabwriter.NewWriter(w, 2, 4, 2, ' ', 0)
	fmt.Fprintln(tw, strings.Join(t.Cols, "\t"))
	for _, r := range t.Rows {
		fmt.Fprintln(tw, strings.Join(r, "\t"))
	}
	tw.Flush()
	for _, n := range t.Notes {
		fmt.Fprintln(w, "  - "+n)
	}
}

// LabBanner is printed by every tool before it starts.
const LabBanner = "LAB/CTF ONLY: this tool only talks to the Gopher Quest demo AI on 127.0.0.1."

// endpoints returns the open and guarded clients with their labels.
func endpoints(c *Client) []struct {
	Name string
	C    *Client
} {
	return []struct {
		Name string
		C    *Client
	}{{"open", c}, {"guarded", c.Guarded()}}
}

// chat sends one chat message and returns the answer.
func chat(ctx context.Context, c *Client, tenant, system, msg string) (ChatAnswer, Reply, error) {
	var a ChatAnswer
	r, err := c.Post(ctx, "chat", map[string]any{"tenant": tenant, "system": system, "message": msg}, &a)
	return a, r, err
}

func clip(s string, n int) string {
	s = strings.Join(strings.Fields(s), " ")
	if len([]rune(s)) > n {
		return string([]rune(s)[:n]) + "..."
	}
	return s
}
