# TripLite API — Phase 1
Base URL: http://localhost:5000/api

## Health
- GET /health — public health check.

## Authentication
- POST /auth/register — body: { "name": "Alex", "email": "alex@example.com", "password": "at-least-8-chars" }. Creates an account and sets an HTTP-only session cookie.
- POST /auth/login — body: { "email": "alex@example.com", "password": "..." }. Authenticates and sets the session cookie.
- POST /auth/logout — clears the session cookie.
- GET /auth/me — requires a valid session cookie or Authorization: Bearer token. Returns the public user profile.

## Error format
{ "success": false, "message": "Human-readable explanation" }
Validation errors may also include an errors array.
