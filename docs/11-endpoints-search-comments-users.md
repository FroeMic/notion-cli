# Notion Search, Comments, and Users Endpoints

## Search

**POST** `/v1/search`

Searches pages and data sources shared with the integration by title.

### Request Body
| Parameter | Type | Description |
|-----------|------|-------------|
| `query` | string | Search term for title matching |
| `filter` | object | Restrict to pages or data sources |
| `sort` | object | Order by last_edited_time |
| `start_cursor` | string | Pagination cursor |
| `page_size` | number | Results per page |

### Example Request
```json
{
  "query": "meeting notes",
  "filter": {
    "property": "object",
    "value": "page"
  },
  "sort": {
    "direction": "descending",
    "timestamp": "last_edited_time"
  },
  "page_size": 10
}
```

### Filter Options
```json
// Pages only
{ "property": "object", "value": "page" }

// Data sources only
{ "property": "object", "value": "data_source" }
```

### Response
```json
{
  "type": "page_or_data_source",
  "object": "list",
  "results": [...],
  "next_cursor": "string or null",
  "has_more": boolean
}
```

### Limitations & Best Practices
- Not designed for bulk document retrieval
- Indexing delays may occur for newly shared content
- Use Query Data Source for searching within a specific database
- Include a refresh button in UIs relying on search
- Specificity improves results

---

## Create a Comment

**POST** `/v1/comments`

Creates a comment on a page, block, or in an existing discussion.

### Required Capabilities
Integration must have "insert comments" capability enabled.

### Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `rich_text` | array | Yes | Comment content (max 100 items) |
| `parent.page_id` | string | One of | Target page ID |
| `parent.block_id` | string | One of | Target block ID |
| `discussion_id` | string | One of | Existing discussion thread ID |
| `attachments` | array | No | File attachments (max 3) |
| `display_name` | object | No | Comment attribution |

### Example Requests

Comment on a page:
```json
{
  "parent": { "page_id": "uuid" },
  "rich_text": [
    { "type": "text", "text": { "content": "This is a comment!" } }
  ]
}
```

Reply to discussion:
```json
{
  "discussion_id": "uuid",
  "rich_text": [
    { "type": "text", "text": { "content": "This is a reply." } }
  ]
}
```

With custom display name:
```json
{
  "parent": { "page_id": "uuid" },
  "rich_text": [...],
  "display_name": {
    "type": "custom",
    "name": "My Bot"
  }
}
```

---

## List Comments

**GET** `/v1/comments`

Retrieves unresolved comments from a page or block.

### Required Capabilities
Integration must have "read comments" capability enabled.

### Parameters
| Parameter | Location | Required | Description |
|-----------|----------|----------|-------------|
| `block_id` | query | Yes | Page or block UUID |
| `start_cursor` | query | No | Pagination cursor |
| `page_size` | query | No | Results per page |

### Response
Returns chronologically ordered comments (ascending).

```json
{
  "object": "list",
  "results": [
    {
      "object": "comment",
      "id": "uuid",
      "parent": { "page_id": "uuid" },
      "discussion_id": "uuid",
      "created_time": "2024-01-01T00:00:00.000Z",
      "created_by": {...},
      "rich_text": [...]
    }
  ],
  "next_cursor": null,
  "has_more": false
}
```

---

## List All Users

**GET** `/v1/users`

Retrieves paginated workspace users. Guests are not included.

### Required Capabilities
Integration must have "user information" capability.

### Parameters
| Parameter | Location | Description |
|-----------|----------|-------------|
| `start_cursor` | query | Pagination cursor |
| `page_size` | query | Results per page |

### Response
```json
{
  "object": "list",
  "results": [
    {
      "object": "user",
      "id": "uuid",
      "name": "John Doe",
      "avatar_url": "https://...",
      "type": "person",
      "person": { "email": "john@example.com" }
    }
  ],
  "has_more": false,
  "next_cursor": null
}
```

---

## Retrieve a User

**GET** `/v1/users/{user_id}`

Retrieves a single user by ID.

### Parameters
| Parameter | Location | Description |
|-----------|----------|-------------|
| `user_id` | path | User UUID |

### Response
Returns full user object (person or bot type).

---

## Retrieve Bot User

**GET** `/v1/users/me`

Retrieves the bot user associated with the API token.

### Response
```json
{
  "object": "user",
  "id": "uuid",
  "name": "My Integration",
  "avatar_url": null,
  "type": "bot",
  "bot": {
    "owner": {
      "type": "workspace",
      "workspace": true
    },
    "workspace_name": "My Workspace"
  }
}
```

Available to integrations at any capability level.
