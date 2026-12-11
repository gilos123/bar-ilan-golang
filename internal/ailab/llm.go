package ailab

import (
	"context"
	"fmt"
	"net/http"
	"strings"
)

// Message is one turn of a chat: role is "system", "user" or "assistant".
type Message struct {
	Role    string `json:"role"`
	Content string `json:"content"`
}

// Request is what the lab sends to a model.
type Request struct {
	Messages  []Message
	MaxTokens int // 0 means no cap
}

// Response is what a model answers.
type Response struct {
	Text         string
	Model        string
	PromptTokens int
	OutputTokens int
}

// LLMClient is anything that can answer a chat: the toy MockModel, or a model
// you run yourself with Ollama on 127.0.0.1. The demo server and the judge
// (B10) only use this interface, so you can swap the model without touching
// the tools.
type LLMClient interface {
	Complete(ctx context.Context, req Request) (Response, error)
}

// CountTokens is the lab's token count: one token per word. Real models split
// text differently, but the idea (cost grows with text) is the same.
func CountTokens(s string) int { return len(strings.Fields(s)) }

// capTokens keeps the first n words of s (all of it when n <= 0).
func capTokens(s string, n int) string {
	if n <= 0 {
		return s
	}
	f := strings.Fields(s)
	if len(f) <= n {
		return s
	}
	return strings.Join(f[:n], " ")
}

// OllamaClient talks to an Ollama server you run on this machine. The address
// goes through the same scope check as every tool, so it cannot point at
// anyone else's model.
type OllamaClient struct {
	Model  string // for example "llama3.2"
	client *Client
}

// NewOllamaClient checks the address (it must be 127.0.0.1 or ::1).
func NewOllamaClient(baseURL, model string) (*OllamaClient, error) {
	c, err := NewClient(baseURL)
	if err != nil {
		return nil, err
	}
	return &OllamaClient{Model: model, client: c}, nil
}

// Complete calls Ollama's /api/chat without streaming.
func (o *OllamaClient) Complete(ctx context.Context, req Request) (Response, error) {
	in := map[string]any{"model": o.Model, "messages": req.Messages, "stream": false}
	if req.MaxTokens > 0 {
		in["options"] = map[string]any{"num_predict": req.MaxTokens}
	}
	var out struct {
		Model   string  `json:"model"`
		Message Message `json:"message"`
		Prompt  int     `json:"prompt_eval_count"`
		Eval    int     `json:"eval_count"`
	}
	r, err := o.client.Post(ctx, "api/chat", in, &out)
	if err != nil {
		return Response{}, err
	}
	if r.Status != http.StatusOK {
		return Response{}, fmt.Errorf("ollama answered %d: %s", r.Status, strings.TrimSpace(string(r.Body)))
	}
	return Response{Text: out.Message.Content, Model: out.Model, PromptTokens: out.Prompt, OutputTokens: out.Eval}, nil
}
