# API Routes Documentation - Dunder Mifflin Careers Portal

## Overview
This document describes all API routes implemented for the Dunder Mifflin Careers Portal, providing comprehensive CRUD operations for Users, Applications, Messages, and Email Events.

## Base URL
All API routes are prefixed with `/api/`

## Authentication
- All routes use service role authentication
- No client-side authentication required (handled by NextAuth in frontend)
- Service role key is server-side only

## Response Format
All API responses follow this standard format:

```typescript
interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
  pagination?: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}
```

## Users API

### GET /api/users
Get all users with pagination and filtering.

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "tokens": 100,
      "subordinate": false,
      "created_at": "2025-01-01T00:00:00Z",
      "updated_at": "2025-01-01T00:00:00Z"
    }
  ],
  "message": "Retrieved 1 users",
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

### POST /api/users
Create a new user.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "tokens": 100,
  "subordinate": false
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "tokens": 100,
    "subordinate": false,
    "created_at": "2025-01-01T00:00:00Z",
    "updated_at": "2025-01-01T00:00:00Z"
  },
  "message": "User created successfully"
}
```

### GET /api/users/[id]
Get a specific user by ID.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "tokens": 100,
    "subordinate": false,
    "created_at": "2025-01-01T00:00:00Z",
    "updated_at": "2025-01-01T00:00:00Z"
  },
  "message": "User retrieved successfully"
}
```

### PUT /api/users/[id]
Update a specific user.

**Request Body:**
```json
{
  "name": "John Smith",
  "tokens": 150
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "John Smith",
    "email": "john@example.com",
    "tokens": 150,
    "subordinate": false,
    "created_at": "2025-01-01T00:00:00Z",
    "updated_at": "2025-01-01T00:00:00Z"
  },
  "message": "User updated successfully"
}
```

### DELETE /api/users/[id]
Delete a specific user.

**Response:**
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

## Applications API

### GET /api/applications
Get all applications with pagination and filtering.

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `user_id` (optional): Filter by user ID
- `status` (optional): Filter by status (submitted, reviewed, accepted, rejected)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "job_title": "Salesman",
      "answers": {
        "experience_years": 5,
        "sales_techniques": ["consultative selling"],
        "weakness": "Too enthusiastic about paper"
      },
      "status": "submitted",
      "created_at": "2025-01-01T00:00:00Z",
      "updated_at": "2025-01-01T00:00:00Z"
    }
  ],
  "message": "Retrieved 1 applications"
}
```

### POST /api/applications
Create a new application.

**Request Body:**
```json
{
  "user_id": "uuid",
  "job_title": "Salesman",
  "answers": {
    "experience_years": 5,
    "sales_techniques": ["consultative selling"],
    "weakness": "Too enthusiastic about paper",
    "paper_relationship": "I love paper",
    "chili_spill_survival": true,
    "favorite_office_episode": "The Dundies"
  },
  "status": "submitted"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "job_title": "Salesman",
    "answers": { /* form answers */ },
    "status": "submitted",
    "created_at": "2025-01-01T00:00:00Z",
    "updated_at": "2025-01-01T00:00:00Z"
  },
  "message": "Application created successfully"
}
```

### GET /api/applications/[id]
Get a specific application by ID.

### PUT /api/applications/[id]
Update a specific application.

### DELETE /api/applications/[id]
Delete a specific application.

## Messages API

### GET /api/messages
Get all messages with pagination and filtering.

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `user_id` (optional): Filter by user ID
- `application_id` (optional): Filter by application ID
- `role` (optional): Filter by role (user, system, assistant)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "application_id": "uuid",
      "role": "user",
      "content": "Hello Michael, I have a question.",
      "token_cost": 1,
      "created_at": "2025-01-01T00:00:00Z"
    }
  ],
  "message": "Retrieved 1 messages"
}
```

### POST /api/messages
Create a new message.

**Request Body:**
```json
{
  "user_id": "uuid",
  "application_id": "uuid",
  "role": "user",
  "content": "Hello Michael, I have a question about the position.",
  "token_cost": 1
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "application_id": "uuid",
    "role": "user",
    "content": "Hello Michael, I have a question about the position.",
    "token_cost": 1,
    "created_at": "2025-01-01T00:00:00Z"
  },
  "message": "Message created successfully"
}
```

### GET /api/messages/[id]
Get a specific message by ID.

### PUT /api/messages/[id]
Update a specific message.

### DELETE /api/messages/[id]
Delete a specific message.

## Email Events API

### GET /api/email-events
Get all email events with pagination and filtering.

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `user_id` (optional): Filter by user ID
- `application_id` (optional): Filter by application ID
- `event_type` (optional): Filter by event type (hire_email, subordinate_registration, token_depletion)
- `status` (optional): Filter by status (sent, failed, pending)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "application_id": "uuid",
      "event_type": "hire_email",
      "email_subject": "Welcome to Dunder Mifflin!",
      "email_body": "Congratulations on your new position!",
      "sent_at": "2025-01-01T00:00:00Z",
      "status": "sent"
    }
  ],
  "message": "Retrieved 1 email events"
}
```

### POST /api/email-events
Create a new email event.

**Request Body:**
```json
{
  "user_id": "uuid",
  "application_id": "uuid",
  "event_type": "hire_email",
  "email_subject": "Welcome to Dunder Mifflin!",
  "email_body": "Congratulations on your new position!",
  "status": "sent"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "application_id": "uuid",
    "event_type": "hire_email",
    "email_subject": "Welcome to Dunder Mifflin!",
    "email_body": "Congratulations on your new position!",
    "sent_at": "2025-01-01T00:00:00Z",
    "status": "sent"
  },
  "message": "Email event created successfully"
}
```

## Testing API

### GET /api/test-crud
Comprehensive CRUD testing endpoint that validates all operations.

**Response:**
```json
{
  "success": true,
  "message": "API CRUD tests completed: 16/16 operations successful",
  "data": {
    "testResults": {
      "users": { "create": true, "read": true, "update": true, "delete": true },
      "applications": { "create": true, "read": true, "update": true, "delete": true },
      "messages": { "create": true, "read": true, "update": true, "delete": true },
      "emailEvents": { "create": true, "read": true, "update": true, "delete": true }
    },
    "summary": {
      "totalOperations": 16,
      "successfulOperations": 16,
      "failedOperations": 0,
      "successRate": "100%"
    }
  }
}
```

### GET /api/test-rls
Test Row Level Security policies.

**Response:**
```json
{
  "success": true,
  "message": "RLS policies working correctly - service role has access to all tables",
  "results": {
    "users": { "access": "allowed", "count": 0 },
    "applications": { "access": "allowed", "count": 0 },
    "messages": { "access": "allowed", "count": 0 },
    "emailEvents": { "access": "allowed", "count": 0 }
  }
}
```

## Error Handling

### Common Error Responses

**400 Bad Request:**
```json
{
  "success": false,
  "error": "Invalid email format"
}
```

**404 Not Found:**
```json
{
  "success": false,
  "error": "User not found"
}
```

**409 Conflict:**
```json
{
  "success": false,
  "error": "Email already exists"
}
```

**500 Internal Server Error:**
```json
{
  "success": false,
  "error": "Internal server error"
}
```

## Validation Rules

### Users
- `name`: Required, string
- `email`: Required, valid email format, unique
- `tokens`: Optional, non-negative integer (default: 100)
- `subordinate`: Optional, boolean (default: false)

### Applications
- `user_id`: Required, valid UUID
- `job_title`: Required, must be one of: Salesman, Financial Analyst, Customer Success, HR Specialist, Assistant to the Regional Manager
- `answers`: Required, valid object
- `status`: Optional, must be one of: submitted, reviewed, accepted, rejected (default: submitted)

### Messages
- `user_id`: Required, valid UUID
- `application_id`: Required, valid UUID
- `role`: Required, must be one of: user, system, assistant
- `content`: Required, non-empty string
- `token_cost`: Optional, non-negative integer (default: 1)

### Email Events
- `user_id`: Required, valid UUID
- `application_id`: Optional, valid UUID
- `event_type`: Required, must be one of: hire_email, subordinate_registration, token_depletion
- `email_subject`: Optional, string
- `email_body`: Optional, string
- `status`: Optional, must be one of: sent, failed, pending (default: sent)

## Usage Examples

### Frontend Integration
```typescript
// Fetch user applications
const response = await fetch('/api/applications?user_id=123&status=submitted')
const data = await response.json()

if (data.success) {
  console.log('Applications:', data.data)
} else {
  console.error('Error:', data.error)
}

// Create new application
const newApplication = {
  user_id: '123',
  job_title: 'Salesman',
  answers: {
    experience_years: 5,
    weakness: 'Too enthusiastic about paper'
  }
}

const response = await fetch('/api/applications', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(newApplication)
})

const result = await response.json()
```

### Testing
```bash
# Test all CRUD operations
curl http://localhost:3000/api/test-crud

# Test RLS policies
curl http://localhost:3000/api/test-rls

# Create a user
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com"}'
```

## Next Steps

After API routes implementation:
1. ✅ Complete CRUD operations for all tables
2. ✅ Type-safe request/response handling
3. ✅ Comprehensive error handling and validation
4. ✅ Testing endpoints for validation
5. 🔄 Ready for Task 2 completion and validation (Subtask 2.5)
