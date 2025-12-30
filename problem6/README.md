# Problem 6: Live Scoreboard API Module Specification

## Overview

This specification describes a backend API module for managing a live scoreboard system that displays the top 10 user scores with real-time updates. The module handles score updates, authentication, and provides live scoreboard data to clients.

## Requirements Summary

1. Display top 10 user scores on a scoreboard
2. Support live updates when scores change
3. Allow users to submit score updates via API calls
4. Prevent unauthorized score manipulation through authentication
5. Ensure data integrity and prevent malicious activities

## Architecture Overview

The scoreboard module consists of several key components:

- Authentication Service: Validates user identity and authorizes score updates
- Score Update API: Receives and processes score update requests
- Score Database: Stores and manages user scores
- Scoreboard Cache: Maintains top 10 scores for fast retrieval
- WebSocket Service: Pushes live updates to connected clients
- Rate Limiting: Prevents abuse and excessive API calls

## API Endpoints

### POST /api/score/update

Updates a user's score after completing an action.

**Request Headers:**
```
Authorization: Bearer <access_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "userId": "string",
  "scoreIncrement": number
}
```

**Response:**
- 200 OK: Score updated successfully
- 401 Unauthorized: Invalid or missing authentication token
- 400 Bad Request: Invalid request data
- 429 Too Many Requests: Rate limit exceeded

**Response Body (200 OK):**
```json
{
  "success": true,
  "userId": "string",
  "newScore": number,
  "rank": number
}
```

### GET /api/scoreboard

Retrieves the current top 10 scores.

**Query Parameters:**
- `limit` (optional): Number of scores to return (default: 10, max: 10)

**Response:**
- 200 OK: Returns scoreboard data

**Response Body:**
```json
{
  "scores": [
    {
      "userId": "string",
      "username": "string",
      "score": number,
      "rank": number,
      "lastUpdated": "ISO8601 timestamp"
    }
  ],
  "generatedAt": "ISO8601 timestamp"
}
```

### GET /api/scoreboard/user/:userId

Retrieves a specific user's score and rank.

**Response:**
- 200 OK: Returns user score data
- 404 Not Found: User not found

**Response Body (200 OK):**
```json
{
  "userId": "string",
  "username": "string",
  "score": number,
  "rank": number,
  "lastUpdated": "ISO8601 timestamp"
}
```

## WebSocket Events

### Connection

Clients connect to: `ws://api.example.com/scoreboard`

**Client -> Server:**
- `subscribe`: Subscribe to scoreboard updates

**Server -> Client:**
- `scoreboard_update`: Broadcasted when top 10 scores change
  ```json
  {
    "event": "scoreboard_update",
    "data": {
      "scores": [...],
      "timestamp": "ISO8601 timestamp"
    }
  }
  ```
- `error`: Error messages
  ```json
  {
    "event": "error",
    "message": "string"
  }
  ```

## Authentication & Authorization

### Token-Based Authentication

All score update requests must include a valid JWT (JSON Web Token) in the Authorization header.

Token payload must include:
- `userId`: User identifier
- `exp`: Expiration timestamp
- `iat`: Issued at timestamp

Token validation:
1. Verify token signature using secret key
2. Check token expiration
3. Validate userId matches request body userId
4. Verify user account is active

### Rate Limiting

Score update endpoint implements rate limiting:
- Per user: Maximum 100 requests per minute
- Per IP: Maximum 500 requests per minute
- Uses sliding window algorithm

Responses include rate limit headers:
- `X-RateLimit-Limit`: Request limit
- `X-RateLimit-Remaining`: Remaining requests
- `X-RateLimit-Reset`: Reset timestamp

## Database Schema

### Users Table
```
id: UUID (Primary Key)
username: VARCHAR(255) (Unique, Not Null)
email: VARCHAR(255) (Unique, Not Null)
createdAt: TIMESTAMP
updatedAt: TIMESTAMP
```

### Scores Table
```
id: UUID (Primary Key)
userId: UUID (Foreign Key -> Users.id, Not Null)
score: INTEGER (Default: 0, Not Null)
lastUpdated: TIMESTAMP (Not Null)
createdAt: TIMESTAMP
INDEX on userId
INDEX on score DESC
```

### Score History Table (for audit)
```
id: UUID (Primary Key)
userId: UUID (Foreign Key -> Users.id, Not Null)
scoreIncrement: INTEGER (Not Null)
previousScore: INTEGER (Not Null)
newScore: INTEGER (Not Null)
timestamp: TIMESTAMP (Not Null)
ipAddress: VARCHAR(45)
INDEX on userId
INDEX on timestamp DESC
```

## Execution Flow

### Score Update Flow

1. Client sends POST request to `/api/score/update` with JWT token and score increment
2. API Gateway/Middleware validates JWT token
3. Rate limiter checks if user has exceeded rate limits
4. Request validation: Verify userId matches token, validate scoreIncrement > 0
5. Database transaction begins:
   a. Lock user's score row for update (prevent race conditions)
   b. Read current score
   c. Calculate new score (currentScore + scoreIncrement)
   d. Update score in database
   e. Insert record into score history table
   f. Commit transaction
6. Check if updated score qualifies for top 10
7. If yes, update scoreboard cache
8. Broadcast scoreboard update via WebSocket to all connected clients
9. Return response with new score and rank

### Scoreboard Retrieval Flow

1. Client sends GET request to `/api/scoreboard`
2. Check cache for recent top 10 scores (TTL: 5 seconds)
3. If cache miss or expired:
   a. Query database for top 10 scores ordered by score DESC
   b. Join with users table to get usernames
   c. Update cache
4. Return cached or fresh scoreboard data

### WebSocket Connection Flow

1. Client establishes WebSocket connection
2. Server authenticates connection using JWT token (sent during handshake)
3. Client sends subscribe message
4. Server adds client to broadcast group
5. On scoreboard updates, server broadcasts to all subscribed clients
6. Clients receive real-time updates without polling

## Data Structures

### Score Object
```typescript
interface Score {
  userId: string;
  username: string;
  score: number;
  rank: number;
  lastUpdated: string;
}
```

### Score Update Request
```typescript
interface ScoreUpdateRequest {
  userId: string;
  scoreIncrement: number;
}
```

### Scoreboard Response
```typescript
interface ScoreboardResponse {
  scores: Score[];
  generatedAt: string;
}
```

## Error Handling

### Error Response Format
```json
{
  "error": {
    "code": "string",
    "message": "string",
    "details": {}
  }
}
```

### Error Codes

- `AUTH_REQUIRED`: Missing or invalid authentication
- `AUTH_EXPIRED`: Authentication token expired
- `USER_NOT_FOUND`: User ID not found in database
- `INVALID_SCORE_INCREMENT`: Score increment must be positive
- `RATE_LIMIT_EXCEEDED`: Too many requests
- `DATABASE_ERROR`: Database operation failed
- `VALIDATION_ERROR`: Request validation failed
- `INTERNAL_ERROR`: Unexpected server error

## Performance Considerations

1. Database indexing on userId and score columns for fast queries
2. Caching top 10 scores with short TTL (5 seconds) to reduce database load
3. Connection pooling for database connections
4. WebSocket connection pooling and message batching
5. Asynchronous processing for non-critical operations (score history logging)

## Security Considerations

1. JWT tokens signed with strong secret key
2. HTTPS/WSS required for all communications
3. Input validation and sanitization on all requests
4. SQL injection prevention through parameterized queries
5. Row-level locking to prevent race conditions in score updates
6. Audit logging of all score changes
7. Monitoring and alerting for suspicious patterns (e.g., rapid score increases)

## Scalability Considerations

1. Database read replicas for scoreboard queries
2. Redis cache for scoreboard data and rate limiting
3. WebSocket server clustering with message bus (Redis Pub/Sub)
4. Horizontal scaling of API servers behind load balancer
5. Database sharding by userId if user base grows significantly

## Monitoring & Logging

Key metrics to monitor:
- Score update request rate
- API response times (p50, p95, p99)
- WebSocket connection count
- Cache hit rate
- Database query performance
- Error rates by type

Log all score updates with:
- User ID
- Score change
- Timestamp
- IP address
- User agent

## Future Improvements

1. Implement leaderboard segmentation (daily, weekly, monthly, all-time)
2. Add achievement system that triggers on score milestones
3. Implement score multipliers or bonus systems
4. Add anti-cheat mechanisms (pattern detection, anomaly detection)
5. Support for score decay over time
6. Add user profile endpoints with detailed statistics
7. Implement score verification system (server-side action validation)
8. Add pagination for extended leaderboards beyond top 10
9. Implement caching strategy for individual user scores
10. Add analytics dashboard for monitoring score distribution

## Implementation Notes

- Use database transactions with appropriate isolation levels for score updates
- Implement optimistic locking or pessimistic locking based on expected concurrency
- Consider using Redis Sorted Sets for efficient top N queries
- WebSocket implementation should handle connection drops and reconnection gracefully
- Implement circuit breaker pattern for external dependencies
- Use message queue for async processing of score history logging
- Consider implementing idempotency keys for score update requests to prevent duplicate processing

