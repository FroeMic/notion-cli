# Notion Database Endpoints

## Create a Database

**POST** `/v1/databases`

Creates a new database with an initial data source.

### Required Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| `parent` | object | Location for the database |

### Optional Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| `title` | array | Rich text (max 100 items) |
| `description` | array | Rich text (max 100 items) |
| `is_inline` | boolean | Display inline in parent |
| `initial_data_source` | object | Contains `properties` schema |
| `icon` | object | Emoji, external, file upload |
| `cover` | object | External or file upload |

### Parent Options
```json
// Under a page
{ "page_id": "<page-uuid>" }

// Workspace root
{ "workspace": true }
```

### Example Request
```json
{
  "parent": { "page_id": "uuid" },
  "title": [{ "type": "text", "text": { "content": "My Database" } }],
  "initial_data_source": {
    "properties": {
      "Name": { "title": {} },
      "Status": {
        "select": {
          "options": [
            { "name": "To Do", "color": "red" },
            { "name": "Done", "color": "green" }
          ]
        }
      },
      "Due Date": { "date": {} }
    }
  }
}
```

### Limitations
- Cannot create `status` properties via API

---

## Retrieve a Database

**GET** `/v1/databases/{database_id}`

Retrieves database metadata and structure.

### Parameters
| Parameter | Location | Description |
|-----------|----------|-------------|
| `database_id` | path | Database UUID |

### Response Fields
| Field | Description |
|-------|-------------|
| `id` | Database identifier |
| `title` | Rich text array |
| `description` | Rich text array |
| `data_sources` | Array with id/name for each data source |
| `parent` | Parent reference |
| `is_inline` | Display mode |
| `in_trash` | Trash status |
| `is_locked` | Lock status |
| `url` | Notion URL |
| `public_url` | Published URL |

---

## Update a Database

**PATCH** `/v1/databases/{database_id}`

Updates database metadata.

### Updateable Fields
| Field | Description |
|-------|-------------|
| `title` | Rich text array |
| `description` | Rich text array |
| `parent` | Move to new location |
| `icon` | Visual icon |
| `cover` | Cover image |
| `is_inline` | Display mode |
| `in_trash` | Trash status |
| `is_locked` | Editing lock |

### Example Request
```json
{
  "title": [{ "type": "text", "text": { "content": "Renamed Database" } }],
  "icon": { "type": "emoji", "emoji": "📊" }
}
```

### Note
To modify data source properties, use the Update Data Source endpoint.

---

## Query a Data Source

**POST** `/v1/data_sources/{data_source_id}/query`

Retrieves a paginated list of pages from a data source.

### Parameters
| Parameter | Location | Description |
|-----------|----------|-------------|
| `data_source_id` | path | Data source UUID |
| `filter_properties[]` | query | Restrict returned properties |

### Request Body
| Field | Type | Description |
|-------|------|-------------|
| `filter` | object | Filter conditions |
| `sorts` | array | Sort rules |
| `start_cursor` | string | Pagination cursor |
| `page_size` | number | Results per page |
| `archived` | boolean | Include archived items |
| `in_trash` | boolean | Include trashed items |

### Example Request
```json
{
  "filter": {
    "and": [
      { "property": "Status", "select": { "equals": "In Progress" } },
      { "property": "Due Date", "date": { "on_or_before": "2024-12-31" } }
    ]
  },
  "sorts": [
    { "property": "Due Date", "direction": "ascending" }
  ],
  "page_size": 50
}
```

### Response
```json
{
  "object": "list",
  "results": [...],
  "next_cursor": "string or null",
  "has_more": boolean
}
```

### Performance Tips
1. Use `filter_properties` to request only needed columns
2. Apply specific filter conditions
3. Implement webhooks instead of polling

---

## Filter Conditions

### Compound Filters
```json
{
  "and": [...],  // All conditions must match
  "or": [...]    // Any condition can match
}
```

Max 100 items per compound filter. Supports 2 levels of nesting.

### Property Filters by Type

**Checkbox:**
```json
{ "property": "Done", "checkbox": { "equals": true } }
```

**Number:**
```json
{ "property": "Price", "number": { "greater_than": 100 } }
```
Operators: `equals`, `does_not_equal`, `greater_than`, `less_than`, `greater_than_or_equal_to`, `less_than_or_equal_to`, `is_empty`, `is_not_empty`

**Text (rich_text, title, email, phone_number, url):**
```json
{ "property": "Name", "rich_text": { "contains": "test" } }
```
Operators: `equals`, `does_not_equal`, `contains`, `does_not_contain`, `starts_with`, `ends_with`, `is_empty`, `is_not_empty`

**Select/Status:**
```json
{ "property": "Status", "select": { "equals": "Done" } }
```
Operators: `equals`, `does_not_equal`, `is_empty`, `is_not_empty`

**Multi-select:**
```json
{ "property": "Tags", "multi_select": { "contains": "Urgent" } }
```
Operators: `contains`, `does_not_contain`, `is_empty`, `is_not_empty`

**Date:**
```json
{ "property": "Due", "date": { "after": "2024-01-01" } }
```
Operators: `equals`, `before`, `after`, `on_or_before`, `on_or_after`, `is_empty`, `is_not_empty`, `past_week`, `past_month`, `past_year`, `this_week`, `next_week`, `next_month`, `next_year`

**Relation/People:**
```json
{ "property": "Assignee", "people": { "contains": "user-uuid" } }
```
Operators: `contains`, `does_not_contain`, `is_empty`, `is_not_empty`

**Files:**
```json
{ "property": "Attachments", "files": { "is_not_empty": true } }
```
Operators: `is_empty`, `is_not_empty`

### Timestamp Filters
```json
{ "timestamp": "created_time", "created_time": { "after": "2024-01-01" } }
```

---

## Sort Conditions

### By Property
```json
{ "property": "Name", "direction": "ascending" }
```

### By Timestamp
```json
{ "timestamp": "last_edited_time", "direction": "descending" }
```

Directions: `ascending`, `descending`

Multiple sorts apply in order (first sort takes precedence).
