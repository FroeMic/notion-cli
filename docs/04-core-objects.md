# Notion Core Objects

## Database Object

A database functions as a container for one or more data sources. Databases can be displayed as inline blocks or standalone full pages.

### Fields
| Field | Type | Description |
|-------|------|-------------|
| `object` | string | Always `"database"` |
| `id` | UUID | Unique database identifier |
| `data_sources` | array | Collection of child data source objects |
| `title` | rich text[] | Database display name |
| `description` | rich text[] | Database description |
| `created_time` | ISO 8601 | Creation timestamp |
| `last_edited_time` | ISO 8601 | Last edit timestamp |
| `created_by` | Partial User | Creator info |
| `last_edited_by` | Partial User | Last editor info |
| `icon` | File/Emoji | Visual icon |
| `cover` | File | Cover image |
| `parent` | object | Parent container reference |
| `url` | string | Notion database URL |
| `is_inline` | boolean | Inline vs. full-page display |
| `archived` | boolean | Archive status |
| `in_trash` | boolean | Trash status |
| `public_url` | string | Published URL if applicable |

## Data Source Object

Data sources are individual tables within a Notion database. Pages are items within data sources.

### Fields
| Field | Type | Description |
|-------|------|-------------|
| `object` | string | Always `"data_source"` |
| `id` | UUID | Unique identifier |
| `properties` | object | Schema definition (property objects) |
| `parent` | object | Parent database reference |
| `title` | rich text[] | Display name |
| `description` | rich text[] | Description |
| `icon` | File/Emoji | Visual icon |
| `created_time` | ISO 8601 | Creation timestamp |
| `last_edited_time` | ISO 8601 | Last edit timestamp |
| `archived` | boolean | Archive status |
| `in_trash` | boolean | Trash status |

## Page Object

A Page object represents a single Notion page with its property values.

### Fields
| Field | Type | Description |
|-------|------|-------------|
| `object` | string | Always `"page"` |
| `id` | UUID | Unique page identifier |
| `created_time` | ISO 8601 | Creation timestamp |
| `last_edited_time` | ISO 8601 | Last edit timestamp |
| `created_by` | Partial User | Creator info |
| `last_edited_by` | Partial User | Last editor info |
| `archived` | boolean | Archive status |
| `in_trash` | boolean | Trash status |
| `icon` | File/Emoji | Page icon |
| `cover` | File | Cover image |
| `properties` | object | Property values matching parent schema |
| `parent` | object | Parent reference |
| `url` | string | Notion page URL |
| `public_url` | string | Published URL if applicable |

## User Object

User objects represent workspace members, guests, and integrations.

### Common Fields
| Field | Type | Description |
|-------|------|-------------|
| `object` | string | Always `"user"` |
| `id` | UUID | Unique identifier |
| `type` | string | `"person"` or `"bot"` |
| `name` | string | Display name |
| `avatar_url` | string | Profile image URL |

### Person User
```json
{
  "type": "person",
  "person": {
    "email": "user@example.com"
  }
}
```

### Bot User
```json
{
  "type": "bot",
  "bot": {
    "owner": { "type": "workspace" },
    "workspace_name": "Workspace Name"
  }
}
```

## Parent Object

Parent objects represent the location of Notion entities within a workspace.

### Parent Types
| Type | Key Property | Use Case |
|------|--------------|----------|
| `database_id` | `database_id` (UUID) | Data source parent |
| `data_source_id` | `data_source_id` + `database_id` | Page parent |
| `page_id` | `page_id` (UUID) | Nested page |
| `workspace` | `workspace: true` | Top-level entity |
| `block_id` | `block_id` (UUID) | Page within block |

## File Object

File objects represent media assets with metadata about hosting location.

### Types
| Type | Description | URL Behavior |
|------|-------------|--------------|
| `file` | Notion-hosted files | URLs expire after 1 hour |
| `file_upload` | API-uploaded files | Referenced by ID |
| `external` | Externally hosted files | Permanent URLs |

### Structure
```json
// Notion-hosted
{
  "type": "file",
  "file": {
    "url": "https://...",
    "expiry_time": "2024-01-01T00:00:00.000Z"
  }
}

// External
{
  "type": "external",
  "external": {
    "url": "https://example.com/image.png"
  }
}

// File upload
{
  "type": "file_upload",
  "file_upload": {
    "id": "uuid-of-upload"
  }
}
```

## Comment Object

Comment objects represent discussions attached to pages or blocks.

### Fields
| Field | Type | Description |
|-------|------|-------------|
| `object` | string | Always `"comment"` |
| `id` | UUID | Unique identifier |
| `parent` | object | Page or block reference |
| `discussion_id` | UUID | Discussion thread ID |
| `created_time` | ISO 8601 | Creation timestamp |
| `last_edited_time` | ISO 8601 | Last edit timestamp |
| `created_by` | Partial User | Creator info |
| `rich_text` | array | Comment content |
| `attachments` | array | File attachments |
