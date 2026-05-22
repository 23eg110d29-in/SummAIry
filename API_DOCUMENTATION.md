# SummAIry API Documentation

This document describes the RESTful HTTP API endpoints provided by the backend server. All requests and responses are exchanged using standard JSON (except for file uploads).

---

## Authentication Endpoints

### 1. Register User
* **URL**: `/api/auth/register`
* **Method**: `POST`
* **Access**: Public
* **Request Body**:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123"
}
```
* **Success Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "_id": "603d9e4a8bca2c293c04f981",
    "name": "John Doe",
    "email": "john@example.com",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```
* **Validation / Error Responses**:
  * `400 Bad Request` if name is missing, email is invalid, password is under 6 characters, or email is already registered.

### 2. Login User
* **URL**: `/api/auth/login`
* **Method**: `POST`
* **Access**: Public
* **Request Body**:
```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```
* **Success Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "_id": "603d9e4a8bca2c293c04f981",
    "name": "John Doe",
    "email": "john@example.com",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```
* **Error Responses**:
  * `401 Unauthorized` if invalid email or password.

### 3. Get Authenticated User Profile
* **URL**: `/api/auth/me`
* **Method**: `GET`
* **Access**: Private (Requires `Authorization: Bearer <token>` header)
* **Success Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "_id": "603d9e4a8bca2c293c04f981",
    "name": "John Doe",
    "email": "john@example.com",
    "createdAt": "2026-05-22T09:20:49.000Z"
  }
}
```

---

## Summary Endpoints (Private)
All requests require the `Authorization: Bearer <token>` header.

### 1. Create/Generate Summary
* **URL**: `/api/summaries`
* **Method**: `POST`
* **Access**: Private
* **Payload Format**: Supports both `application/json` and `multipart/form-data`.
* **JSON Body Parameters** (For text/URL inputs):
```json
{
  "inputType": "text" | "url",
  "summaryType": "short" | "detailed" | "bullets" | "executive" | "academic" | "meeting", // defaults to "detailed"
  "content": "Paste raw text content here (at least 50 chars)...", // Required if inputType is "text"
  "url": "https://example.com/article" // Required if inputType is "url"
}
```
* **Multipart Parameters** (For file uploads):
  * `inputType`: `"file"`
  * `summaryType`: `"short" | "detailed" | "bullets" | "executive" | "academic" | "meeting"`
  * `file`: (Attachment field; supports `.pdf` and `.txt`. Optional size cap via server env `MAX_FILE_SIZE_MB` — not a fixed documentation limit.)
* **Success Response (210 Created)**:
```json
{
  "success": true,
  "data": {
    "_id": "603d9e4a8bca2c293c04f999",
    "userId": "603d9e4a8bca2c293c04f981",
    "title": "Decentralized Finance Overview",
    "originalContent": "Dense original content...",
    "summaryType": "detailed",
    "summaryText": "Active detailed summary copy...",
    "summaryFormats": {
      "short": "Short summary...",
      "detailed": "Detailed summary...",
      "bullets": "- Highlight 1\n- Highlight 2...",
      "executive": "Executive summary...",
      "academic": "Academic summary...",
      "meeting": "Meeting notes..."
    },
    "keywords": ["finance", "blockchain", "protocols"],
    "mainTopics": ["DeFi Yields", "Liquidity Pools"],
    "actionableInsights": ["Diversify assets across pools", "Audit smart contracts"],
    "sentiment": {
      "label": "Positive",
      "score": 80,
      "explanation": "Tone is highly optimistic and emphasizes technical security benefits."
    },
    "readingTime": {
      "original": 12,
      "summary": 2.5,
      "reduction": 79
    },
    "createdAt": "2026-05-22T09:24:22.000Z"
  }
}
```

### 2. Fetch User Summary Archive (History)
* **URL**: `/api/summaries`
* **Method**: `GET`
* **Access**: Private
* **Query Parameters**:
  * `search`: (Optional) Filter by keywords searching title/text/content.
  * `type`: (Optional) Filter by active format, e.g. `bullets`.
* **Success Response (200 OK)**:
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "603d9e4a8bca2c293c04f999",
      "title": "Decentralized Finance Overview",
      "summaryType": "detailed",
      "summaryText": "Active detailed summary copy...",
      "summaryFormats": { ... },
      "keywords": ["finance", "blockchain"],
      "mainTopics": ["DeFi Yields"],
      "sentiment": { "label": "Positive", "score": 80 },
      "readingTime": { "original": 12, "summary": 2.5, "reduction": 79 },
      "createdAt": "2026-05-22T09:24:22.000Z"
    }
  ]
}
```
*(Note: `originalContent` is excluded from history responses for fast payloads)*

### 3. Fetch Specific Summary Details
* **URL**: `/api/summaries/:id`
* **Method**: `GET`
* **Access**: Private
* **Success Response (200 OK)**: Returns the complete summary document including `originalContent`.

### 4. Switch Summary Active Format (Toggle Type)
* **URL**: `/api/summaries/:id/type`
* **Method**: `PUT`
* **Access**: Private
* **Request Body**:
```json
{
  "summaryType": "bullets" // short | detailed | bullets | executive | academic | meeting
}
```
* **Success Response (200 OK)**: Returns the updated summary document with new active `summaryType` and `summaryText` mapped from the cached formats, instantly without re-invoking the AI.

### 5. Delete Summary
* **URL**: `/api/summaries/:id`
* **Method**: `DELETE`
* **Access**: Private
* **Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Summary and associated chat logs deleted successfully"
}
```

### 6. Get Analytics Dashboard Data
* **URL**: `/api/summaries/analytics/dashboard`
* **Method**: `GET`
* **Access**: Private
* **Success Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "totalSummaries": 12,
    "timeSavedMinutes": 48,
    "avgOriginalTime": 6.2,
    "avgSummaryTime": 1.4,
    "avgReductionPercentage": 77,
    "typeDistribution": [
      { "_id": "bullets", "count": 6 },
      { "_id": "detailed", "count": 4 }
    ],
    "activityTimeline": [
      { "_id": "2026-05-20", "count": 2 },
      { "_id": "2026-05-22", "count": 1 }
    ],
    "sentimentDistribution": [
      { "_id": "Positive", "count": 7 },
      { "_id": "Neutral", "count": 5 }
    ]
  }
}
```

---

## Chat Endpoints (Private)
All requests require the `Authorization: Bearer <token>` header.

### 1. Ask a Question About a Summary
* **URL**: `/api/chats`
* **Method**: `POST`
* **Access**: Private
* **Request Body**:
```json
{
  "summaryId": "603d9e4a8bca2c293c04f999",
  "question": "What smart contracts audits did they recommend?"
}
```
* **Success Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "_id": "603d9e4a8bca2c293c04fbb1",
    "userId": "603d9e4a8bca2c293c04f881",
    "summaryId": "603d9e4a8bca2c293c04f999",
    "question": "What smart contracts audits did they recommend?",
    "answer": "The text recommends auditing smart contracts using third-party auditors prior to deploying capital to prevent exploits.",
    "createdAt": "2026-05-22T09:28:10.000Z"
  }
}
```

### 2. Fetch Chat History logs
* **URL**: `/api/chats/:summaryId`
* **Method**: `GET`
* **Access**: Private
* **Success Response (200 OK)**:
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "603d9e4a8bca2c293c04fbb1",
      "question": "What smart contracts audits did they recommend?",
      "answer": "The text recommends auditing smart contracts using third-party auditors prior to deploying capital to prevent exploits.",
      "createdAt": "2026-05-22T09:28:10.000Z"
    }
  ]
}
```
