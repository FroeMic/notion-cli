# Notion Block Endpoints

## Retrieve Block Children

**GET** `/v1/blocks/{block_id}/children`

Returns a paginated array of child block objects.

### Parameters
| Parameter | Location | Description |
|-----------|----------|-------------|
| `block_id` | path | Parent block UUID |
| `start_cursor` | query | Pagination cursor |
| `page_size` | query | Results per page |

### Response
```json
{
  "type": "block",
  "object": "list",
  "results": [...],
  "next_cursor": "uuid or null",
  "has_more": boolean
}
```

### Important Notes
- Returns only first level of children
- For nested structures, recursively query each child's children
- Check `has_children: true` to know if block has nested content

---

## Append Block Children

**PATCH** `/v1/blocks/{block_id}/children`

Creates and appends new child blocks.

### Constraints
| Limit | Value |
|-------|-------|
| Maximum blocks per request | 100 |
| Maximum nesting levels | 2 |

**Important:** Existing blocks cannot be moved using this endpoint.

### Parameters
| Parameter | Location | Description |
|-----------|----------|-------------|
| `block_id` | path | Parent block/page UUID |
| `children` | body | Array of block objects |
| `position` | body | Where to insert blocks |

### Position Options
```json
// Append to end (default)
{ "type": "end" }

// Insert at start
{ "type": "start" }

// After specific block
{ "type": "after_block", "after_block": { "id": "<block-uuid>" } }
```

### Example Request
```json
{
  "children": [
    {
      "object": "block",
      "type": "heading_2",
      "heading_2": {
        "rich_text": [{ "type": "text", "text": { "content": "Section Title" } }]
      }
    },
    {
      "object": "block",
      "type": "paragraph",
      "paragraph": {
        "rich_text": [{ "type": "text", "text": { "content": "Paragraph content." } }]
      }
    }
  ],
  "position": { "type": "end" }
}
```

### Response
Returns paginated list of newly created blocks.

---

## Retrieve a Block

**GET** `/v1/blocks/{block_id}`

Retrieves a single block object.

### Parameters
| Parameter | Location | Description |
|-----------|----------|-------------|
| `block_id` | path | Block UUID |

### Response
Returns full block object with all properties.

If `has_children: true`, use the retrieve block children endpoint to get nested content.

---

## Update a Block

**PATCH** `/v1/blocks/{block_id}`

Updates block content. Replaces the entire value for a given field.

### Updateable Fields by Block Type

**All blocks:**
- `archived`: Move to/from trash
- `in_trash`: Move to/from trash

**Text-based blocks (paragraph, headings, lists, etc.):**
- `rich_text`: Content array
- `color`: Text/background color
- `is_toggleable`: Convert heading to toggle (headings only)

**To-do blocks:**
- `rich_text`, `checked`, `color`

**Code blocks:**
- `rich_text`, `language`, `caption`

**Media blocks (image, video, audio, file, pdf):**
- `url` (external), `caption`

**Embed/Bookmark blocks:**
- `url`, `caption`

**Table blocks:**
- `has_column_header`, `has_row_header`

**Table row blocks:**
- `cells`: Array of cell content

**Column blocks:**
- `width_ratio`: Column width

### Example Request
```json
{
  "paragraph": {
    "rich_text": [
      {
        "type": "text",
        "text": { "content": "Updated content" },
        "annotations": { "bold": true }
      }
    ]
  }
}
```

### Limitations
- Child page/database blocks must be updated via their respective endpoints
- Block children cannot be directly modified; use append endpoint

---

## Delete a Block

**DELETE** `/v1/blocks/{block_id}`

Archives (soft-deletes) a block by setting `archived: true`.

### Parameters
| Parameter | Location | Description |
|-----------|----------|-------------|
| `block_id` | path | Block UUID |

### Response
Returns the archived block object.

### Recovery
Use Update Block or Update Page endpoints to restore archived blocks:
```json
{
  "archived": false
}
```
