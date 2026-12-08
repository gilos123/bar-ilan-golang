package leaderboard

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"time"
)

// SupabaseStore keeps players in the `players` table of a Supabase Postgres
// database, through Supabase's REST API (PostgREST). It needs the project's
// secret key, which may bypass row level security. That key must only ever
// live in the server's environment (SUPABASE_SECRET_KEY), never in the browser
// or in git.
type SupabaseStore struct {
	URL    string // https://<project>.supabase.co
	Key    string // a secret key (sb_secret_...) or the legacy service_role key
	Client *http.Client

	restPath string // "/rest/v1/" on Supabase; "/" for a bare PostgREST in tests
}

// NewSupabaseStore returns a store for the project at baseURL.
func NewSupabaseStore(baseURL, key string) *SupabaseStore {
	return &SupabaseStore{
		URL:    strings.TrimRight(baseURL, "/"),
		Key:    key,
		Client: &http.Client{Timeout: 10 * time.Second},

		restPath: "/rest/v1/",
	}
}

const boardOrder = "stars.desc,levels.desc,updated_at.asc"

// do sends one REST request and decodes a JSON answer into out (if not nil).
func (s *SupabaseStore) do(ctx context.Context, method, path string, q url.Values, body any, headers map[string]string, out any) (*http.Response, error) {
	var rd io.Reader
	if body != nil {
		b, err := json.Marshal(body)
		if err != nil {
			return nil, err
		}
		rd = bytes.NewReader(b)
	}
	u := s.URL + s.restPath + path
	if len(q) > 0 {
		u += "?" + q.Encode()
	}
	req, err := http.NewRequestWithContext(ctx, method, u, rd)
	if err != nil {
		return nil, err
	}
	req.Header.Set("apikey", s.Key)
	// Legacy service_role keys are JWTs and also go in Authorization.
	// New sb_secret_ keys only go in the apikey header.
	if strings.HasPrefix(s.Key, "eyJ") {
		req.Header.Set("Authorization", "Bearer "+s.Key)
	}
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	for k, v := range headers {
		req.Header.Set(k, v)
	}
	res, err := s.Client.Do(req)
	if err != nil {
		return nil, fmt.Errorf("database: %w", err)
	}
	defer res.Body.Close()
	data, _ := io.ReadAll(io.LimitReader(res.Body, 1<<20))
	if res.StatusCode >= 300 {
		return res, fmt.Errorf("database answered %d: %s", res.StatusCode, strings.TrimSpace(string(data)))
	}
	if out != nil && len(data) > 0 {
		if err := json.Unmarshal(data, out); err != nil {
			return res, fmt.Errorf("database: %w", err)
		}
	}
	return res, nil
}

const playerCols = "id,name,stars,levels,updated_at"

func (s *SupabaseStore) Top(ctx context.Context, n int) ([]Player, error) {
	var ps []Player
	q := url.Values{"select": {playerCols}, "order": {boardOrder}, "limit": {strconv.Itoa(n)}}
	_, err := s.do(ctx, http.MethodGet, "players", q, nil, nil, &ps)
	return ps, err
}

func (s *SupabaseStore) Get(ctx context.Context, id string) (Player, bool, error) {
	var ps []Player
	q := url.Values{"select": {playerCols}, "id": {"eq." + id}}
	if _, err := s.do(ctx, http.MethodGet, "players", q, nil, nil, &ps); err != nil || len(ps) == 0 {
		return Player{}, false, err
	}
	return ps[0], true, nil
}

func (s *SupabaseStore) Put(ctx context.Context, p Player) error {
	q := url.Values{"on_conflict": {"id"}}
	h := map[string]string{"Prefer": "resolution=merge-duplicates,return=minimal"}
	_, err := s.do(ctx, http.MethodPost, "players", q, p, h, nil)
	return err
}

func (s *SupabaseStore) Delete(ctx context.Context, id string) error {
	q := url.Values{"id": {"eq." + id}}
	_, err := s.do(ctx, http.MethodDelete, "players", q, nil, map[string]string{"Prefer": "return=minimal"}, nil)
	return err
}

func (s *SupabaseStore) CountAhead(ctx context.Context, p Player, exact bool) (int, error) {
	st, lv := strconv.Itoa(p.Stars), strconv.Itoa(p.Levels)
	filter := "(stars.gt." + st + ",and(stars.eq." + st + ",levels.gt." + lv + ")"
	if exact {
		// Quote the time: it holds dots and colons, which PostgREST reads as syntax.
		t := `"` + p.UpdatedAt.UTC().Format(time.RFC3339Nano) + `"`
		filter += ",and(stars.eq." + st + ",levels.eq." + lv + ",updated_at.lt." + t + ")"
	}
	filter += ")"
	q := url.Values{"select": {"id"}, "or": {filter}}
	h := map[string]string{"Prefer": "count=exact", "Range-Unit": "items", "Range": "0-0"}
	res, err := s.do(ctx, http.MethodHead, "players", q, nil, h, nil)
	if err != nil {
		return 0, err
	}
	return parseCount(res.Header.Get("Content-Range"))
}

// parseCount reads the total from a Content-Range header such as "0-0/42" or "*/0".
func parseCount(cr string) (int, error) {
	i := strings.LastIndexByte(cr, '/')
	if i < 0 {
		return 0, fmt.Errorf("database: no count in %q", cr)
	}
	return strconv.Atoi(cr[i+1:])
}
