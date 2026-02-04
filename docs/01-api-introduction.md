# Notion API Introduction

## Base URL & Protocol
- **Base URL:** `https://api.notion.com`
- **Protocol:** HTTPS is mandatory for all requests
- **Architecture:** RESTful API following standard conventions

## Authentication
You need an **integration token** to interact with the Notion API. Obtain this from the integration settings page after creating an integration. Admin access to your workspace is required to retrieve tokens.

The API uses HTTP bearer tokens passed through the `Authorization` header:
```
Authorization: Bearer <integration_token>
```

## Required Headers
| Header | Value | Required |
|--------|-------|----------|
| `Authorization` | `Bearer <token>` | Yes |
| `Content-Type` | `application/json` | Yes (for POST/PATCH) |
| `Notion-Version` | `2025-09-03` | Yes |

## Request/Response Format
- Bodies are JSON-encoded
- Property names use `snake_case`
- Temporal values follow ISO 8601 format
- Top-level resources include an `"object"` property identifying resource type
- Resources use UUIDv4 `"id"` properties (dashes optional in requests)

## HTTP Methods
| Method | Purpose |
|--------|---------|
| GET | Retrieve resources |
| POST | Create resources, search, query |
| PATCH | Update resources |
| DELETE | Archive/trash resources |

## Versioning

The API requires the `Notion-Version` header on all requests. Current version: **2025-09-03**

New API versions are released only for backwards-incompatible changes. Notion maintains support for older API versions indefinitely with no current deprecation plans.

```
-H "Notion-Version: 2025-09-03"
```

## SDK Availability
Notion provides open-source JavaScript SDK. The SDK automatically sets the appropriate version header.

```javascript
import { Client } from '@notionhq/client';
const notion = new Client({ auth: process.env.NOTION_ACCESS_TOKEN });
```

## Pagination
The API supports cursor-based pagination:
- Default: 10 items per call
- Maximum: 100 items per call
- Response includes `next_cursor` and `has_more` fields
- Pass `start_cursor` to fetch next page
