// Package frod — thin server SDK for FraudLens Antifraud API (secret key fk_sk_*).
package frod

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"
)

type Client struct {
	SecretKey string
	BaseURL   string
	HTTP      *http.Client
}

func New(secretKey, baseURL string) *Client {
	if baseURL == "" {
		baseURL = "https://fraudlens.io"
	}
	return &Client{
		SecretKey: secretKey,
		BaseURL:   strings.TrimRight(baseURL, "/"),
		HTTP:      &http.Client{Timeout: 30 * time.Second},
	}
}

type Error struct {
	Status  int
	Code    string
	Message string
	Body    map[string]any
}

func (e *Error) Error() string { return e.Message }

func (c *Client) req(method, path string, body any, extra map[string]string) (map[string]any, error) {
	var rdr io.Reader
	if body != nil {
		b, err := json.Marshal(body)
		if err != nil {
			return nil, err
		}
		rdr = bytes.NewReader(b)
	}
	httpReq, err := http.NewRequest(method, c.BaseURL+path, rdr)
	if err != nil {
		return nil, err
	}
	httpReq.Header.Set("X-Api-Key", c.SecretKey)
	httpReq.Header.Set("Accept", "application/json")
	if body != nil {
		httpReq.Header.Set("Content-Type", "application/json")
	}
	for k, v := range extra {
		httpReq.Header.Set(k, v)
	}
	res, err := c.HTTP.Do(httpReq)
	if err != None {
		return nil, err
	}
	defer res.Body.Close()
	raw, _ := io.ReadAll(res.Body)
	var data map[string]any
	_ = json.Unmarshal(raw, &data)
	if res.StatusCode >= 400 {
		msg := res.Status
		code := "http_error"
		if data != nil {
			if errObj, ok := data["error"].(map[string]any); ok {
				if m, ok := errObj["message"].(string); ok {
					msg = m
				}
				if c0, ok := errObj["code"].(string); ok {
					code = c0
				}
			}
		}
		return nil, &Error{Status: res.StatusCode, Code: code, Message: msg, Body: data}
	}
	return data, nil
}

func (c *Client) Assess(input map[string]any, idempotencyKey string) (map[string]any, error) {
	extra := map[string]string{}
	if idempotencyKey != "" {
		extra["Idempotency-Key"] = idempotencyKey
	}
	return c.req("POST", "/v1/assess", input, extra)
}

func (c *Client) Email(address string) (map[string]any, error) {
	return c.req("GET", "/v1/email/"+url.PathEscape(address), nil, nil)
}

func (c *Client) Health() (map[string]any, error) {
	return c.req("GET", "/v1/health", nil, nil)
}

func (c *Client) Account() (map[string]any, error) {
	return c.req("GET", "/v1/account", nil, nil)
}

func MustAssess(c *Client, input map[string]any) map[string]any {
	out, err := c.Assess(input, "")
	if err != nil {
		panic(fmt.Sprintf("frod assess: %v", err))
	}
	return out
}
