# Notion Page Endpoints

## Create a Page

**POST** `/v1/pages`

Creates a new page.

### Required Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `parent` | object | Where to create the page |
| `properties` | object | Page property values |

### Parent Options
```json
// Under a page
{ "page_id": "<page-uuid>" }

// Under a database (via data source)
{ "data_source_id": "<data-source-uuid>" }

// Legacy: under database directly
{ "database_id": "<database-uuid>" }

// Workspace root (public integrations only)
{ "workspace": true }
```

### Optional Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `children` | array | Block content (max 100 items) |
| `icon` | object | Emoji, external URL, or file upload |
| `cover` | object | External URL or file upload |
| `template` | object | Apply template blueprint |
| `position` | object | Control placement |

### Example Request
```json
{
  "parent": { "data_source_id": "uuid" },
  "properties": {
    "Name": {
      "title": [{ "text": { "content": "New Page" } }]
    },
    "Status": {
      "select": { "name": "In Progress" }
    }
  },
  "children": [
    {
      "object": "block",
      "type": "paragraph",
      "paragraph": {
        "rich_text": [{ "type": "text", "text": { "content": "Hello!" } }]
      }
    }
  ]
}
```

### Response
Returns `pageObjectResponse` or `partialPageObjectResponse` (when templates apply asynchronously).

---

## Retrieve a Page

**GET** `/v1/pages/{page_id}`

Retrieves a page object. Returns properties, not page content (use block endpoints for content).

### Parameters
| Parameter | Location | Description |
|-----------|----------|-------------|
| `page_id` | path | Page UUID |
| `filter_properties` | query | Array of property IDs (max 100) |

### Important Limitation
Maximum 25 references per property. For properties exceeding this, use the property item endpoint.

### Response
Returns `pageObjectResponse` with all page metadata and properties.

---

## Retrieve a Page Property Item

**GET** `/v1/pages/{page_id}/properties/{property_id}`

Retrieves a specific property value with full pagination support.

### Parameters
| Parameter | Location | Description |
|-----------|----------|-------------|
| `page_id` | path | Page UUID |
| `property_id` | path | Property ID |
| `start_cursor` | query | Pagination cursor |
| `page_size` | query | Results per page |

### Response
- Simple properties: Single value object
- Paginated properties (title, rich_text, relation, people): List with `next_url`

---

## Update a Page

**PATCH** `/v1/pages/{page_id}`

Updates page properties and metadata.

### Updateable Fields
| Field | Description |
|-------|-------------|
| `properties` | Modify property values |
| `icon` | Change page icon |
| `cover` | Change cover image |
| `is_locked` | Toggle edit lock |
| `archived` | Archive/restore page |
| `in_trash` | Move to/from trash |
| `template` | Apply template |
| `erase_content` | Delete all blocks before template |

### Example Request
```json
{
  "properties": {
    "Status": {
      "select": { "name": "Complete" }
    }
  },
  "icon": {
    "type": "emoji",
    "emoji": "✅"
  }
}
```

### Restrictions
- Cannot update rollup, created_by, created_time, last_edited_by, last_edited_time
- Cannot change parent (use move endpoint)

---

## Archive a Page

**PATCH** `/v1/pages/{page_id}`

Archives (soft-deletes) a page.

```json
{
  "archived": true
}
```

Or:
```json
{
  "in_trash": true
}
```

To restore:
```json
{
  "archived": false
}
```

**Note:** API does not support permanent deletion.

---

## Move a Page

**POST** `/v1/pages/{page_id}/move`

Moves a page to a new parent location.

### Constraints
- Page must be a regular Notion page (not a database)
- Integration needs edit access to both page and new parent

### Parent Options

Move under another page:
```json
{
  "parent": {
    "type": "page_id",
    "page_id": "<parent-page-uuid>"
  }
}
```

Move into a database:
```json
{
  "parent": {
    "type": "data_source_id",
    "data_source_id": "<data-source-uuid>"
  }
}
```

### Limitations
- Cannot move databases
- Cannot move other block types
