package leaderboard

import (
	"context"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
	"time"
)

// clockBoard returns a board on store whose clock moves one second per call.
func clockBoard(store Store) Board {
	t := time.Date(2026, 12, 8, 0, 0, 0, 0, time.UTC)
	return Board{Store: store, Now: func() time.Time { t = t.Add(time.Second); return t }}
}

func summary(rows []Row) string {
	var parts []string
	for _, r := range rows {
		parts = append(parts, fmt.Sprintf("%d:%s:%d:%d:%v", r.Place, r.Name, r.Stars, r.Levels, r.Me))
	}
	return strings.Join(parts, ",")
}

func TestBoardRules(t *testing.T) { checkBoardRules(t, NewMemoryStore()) }

// TestBoardRulesOnPostgREST runs the same rules against a real PostgREST and
// Postgres with supabase/schema.sql loaded. CI sets LEADERBOARD_TEST_URL.
func TestBoardRulesOnPostgREST(t *testing.T) {
	u := os.Getenv("LEADERBOARD_TEST_URL")
	if u == "" {
		t.Skip("set LEADERBOARD_TEST_URL to a PostgREST URL (see .github/workflows/pages.yml)")
	}
	s := NewSupabaseStore(u, "test")
	s.restPath = "/"
	checkBoardRules(t, s)
}

func checkBoardRules(t *testing.T, store Store) {
	ctx := context.Background()
	b := clockBoard(store)
	mustRank := func(id, name string, stars, levels, want int) {
		t.Helper()
		got, err := b.Submit(ctx, id, name, stars, levels)
		if err != nil || got != want {
			t.Fatalf("Submit(%s) = %d, %v; want %d", id, got, err, want)
		}
	}
	mustRank("aaaaaaaa-1", "  Dana  ", 6, 2, 1)
	mustRank("bbbbbbbb-2", "גיל", 9, 3, 1)
	// A lower score from an old tab keeps the best numbers but takes the new name.
	mustRank("bbbbbbbb-2", "Gil", 3, 1, 1)

	rows, _ := b.Rows(ctx, "")
	if got := summary(rows); got != "1:Gil:9:3:false,2:Dana:6:2:false" {
		t.Fatalf("board = %s", got)
	}

	// Only the asking player's row is marked, even when names repeat.
	mustRank("gggggggg-7", "Dana", 1, 1, 3)
	rows, _ = b.Rows(ctx, "aaaaaaaa-1")
	if got := summary(rows); got != "1:Gil:9:3:false,2:Dana:6:2:true,3:Dana:1:1:false" {
		t.Fatalf("board for Dana = %s", got)
	}

	// A player below the top 20 still sees their own row and place.
	for i := 1; i <= 20; i++ {
		mustRank(fmt.Sprintf("hhhhhhhh-%d", i), fmt.Sprintf("Pro%d", i), 60, 20, 1)
	}
	rows, _ = b.Rows(ctx, "gggggggg-7")
	if len(rows) != 21 || rows[20].Place != 23 || !rows[20].Me {
		t.Fatalf("want top 20 plus my row at place 23, got %s", summary(rows[19:]))
	}
	// Ties: whoever got there first ranks higher, and re-sending the same
	// score must not push a player down.
	if rows[0].Name != "Pro1" {
		t.Fatalf("first place = %s, want Pro1", rows[0].Name)
	}
	mustRank("hhhhhhhh-1", "Pro1", 60, 20, 1)
	rows, _ = b.Rows(ctx, "")
	if rows[0].Name != "Pro1" {
		t.Fatalf("re-sending a score moved Pro1 down")
	}

	if err := b.Leave(ctx, "gggggggg-7"); err != nil {
		t.Fatal(err)
	}
	if rows, _ = b.Rows(ctx, "gggggggg-7"); len(rows) != 20 {
		t.Fatalf("after leaving, want 20 rows, got %d", len(rows))
	}
}

func TestSubmitRejectsBadInput(t *testing.T) {
	b := clockBoard(NewMemoryStore())
	cases := []struct {
		id, name      string
		stars, levels int
	}{
		{"short", "Dana", 0, 0},
		{"aaaaaaaa-1", "", 0, 0},
		{"aaaaaaaa-1", "a name that is far too long", 0, 0},
		{"aaaaaaaa-1", "<script>", 0, 0},
		{"aaaaaaaa-1", "Dana", 4, 1},
		{"aaaaaaaa-1", "Dana", 0, 101},
		{"aaaaaaaa-1", "Dana", -1, 1},
	}
	for _, c := range cases {
		if _, err := b.Submit(context.Background(), c.id, c.name, c.stars, c.levels); !IsInvalid(err) {
			t.Errorf("Submit(%+v): want an invalid-input error, got %v", c, err)
		}
	}
}

// TestSupabaseRequests checks that SupabaseStore sends the REST calls
// PostgREST expects, with the secret key in the apikey header.
func TestSupabaseRequests(t *testing.T) {
	var seen []string
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("apikey") != "sb_secret_test" {
			t.Errorf("missing apikey header")
		}
		seen = append(seen, r.Method+" "+r.URL.Path+"?"+r.URL.RawQuery+" "+r.Header.Get("Prefer"))
		switch r.Method {
		case http.MethodGet:
			fmt.Fprint(w, `[{"id":"aaaaaaaa-1","name":"Dana","stars":6,"levels":2,"updated_at":"2026-12-08T10:00:00.123456+00:00"}]`)
		case http.MethodHead:
			w.Header().Set("Content-Range", "0-0/4")
		default:
			w.WriteHeader(http.StatusCreated)
		}
	}))
	defer srv.Close()

	s := NewSupabaseStore(srv.URL+"/", "sb_secret_test")
	ctx := context.Background()
	p, ok, err := s.Get(ctx, "aaaaaaaa-1")
	if err != nil || !ok || p.Name != "Dana" || p.UpdatedAt.Nanosecond() != 123456000 {
		t.Fatalf("Get = %+v %v %v", p, ok, err)
	}
	if n, err := s.CountAhead(ctx, p, true); err != nil || n != 4 {
		t.Fatalf("CountAhead = %d, %v", n, err)
	}
	if err := s.Put(ctx, p); err != nil {
		t.Fatal(err)
	}
	if err := s.Delete(ctx, p.ID); err != nil {
		t.Fatal(err)
	}
	want := []string{
		"GET /rest/v1/players?id=eq.aaaaaaaa-1&select=id%2Cname%2Cstars%2Clevels%2Cupdated_at ",
		`HEAD /rest/v1/players?or=%28stars.gt.6%2Cand%28stars.eq.6%2Clevels.gt.2%29%2Cand%28stars.eq.6%2Clevels.eq.2%2Cupdated_at.lt.%222026-12-08T10%3A00%3A00.123456Z%22%29%29&select=id count=exact`,
		"POST /rest/v1/players?on_conflict=id resolution=merge-duplicates,return=minimal",
		"DELETE /rest/v1/players?id=eq.aaaaaaaa-1 return=minimal",
	}
	if strings.Join(seen, "\n") != strings.Join(want, "\n") {
		t.Fatalf("requests:\n%s\nwant:\n%s", strings.Join(seen, "\n"), strings.Join(want, "\n"))
	}
}
