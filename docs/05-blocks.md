# Notion Block Objects

## Overview

A block object represents a discrete piece of content within Notion. The API translates UI elements—headings, toggles, paragraphs, lists, media—into different block type objects.

## Core Block Structure

| Field | Type | Description |
|-------|------|-------------|
| `object` | string | Always `"block"` |
| `id` | UUID | Unique identifier |
| `type` | string | Block category enum |
| `parent` | object | Parent block/page reference |
| `created_time` | ISO 8601 | Creation timestamp |
| `last_edited_time` | ISO 8601 | Last edit timestamp |
| `created_by` | Partial User | Creator info |
| `last_edited_by` | Partial User | Last editor info |
| `archived` | boolean | Archive status |
| `in_trash` | boolean | Trash status |
| `has_children` | boolean | Has nested blocks |
| `{type}` | object | Type-specific properties |

## Supported Block Types (29 total)

### Text Content Blocks
| Type | Description | Supports Children |
|------|-------------|-------------------|
| `paragraph` | Rich text content | Yes |
| `heading_1` | Large heading | Yes (if toggleable) |
| `heading_2` | Medium heading | Yes (if toggleable) |
| `heading_3` | Small heading | Yes (if toggleable) |
| `quote` | Attributed quote | Yes |
| `callout` | Rich text with icon | Yes |
| `code` | Code with syntax highlighting | No |
| `equation` | KaTeX expression | No |

### List Blocks
| Type | Description | Supports Children |
|------|-------------|-------------------|
| `bulleted_list_item` | Unordered list item | Yes |
| `numbered_list_item` | Ordered list item | Yes |
| `to_do` | Checkbox item | Yes |

### Structural Blocks
| Type | Description | Supports Children |
|------|-------------|-------------------|
| `toggle` | Collapsible section | Yes |
| `column_list` | Container for columns | Yes |
| `column` | Single column | Yes |
| `table` | Grid container | Yes (table_row) |
| `table_row` | Table row | No |
| `table_of_contents` | Auto navigation | No |
| `divider` | Horizontal separator | No |
| `breadcrumb` | Navigation element | No |

### Media Blocks
| Type | Supported Formats |
|------|-------------------|
| `image` | .bmp, .gif, .heic, .jpeg, .jpg, .png, .svg, .tif, .tiff |
| `video` | .mp4, .mov, .avi, .mkv + YouTube/embedded |
| `audio` | .mp3, .wav, .ogg, .m4a |
| `file` | Any file with caption |
| `pdf` | PDF documents |
| `embed` | Third-party website embeds |
| `bookmark` | URL with caption |

### Reference Blocks
| Type | Description |
|------|-------------|
| `child_page` | Nested page with title |
| `child_database` | Nested database with title |
| `link_preview` | Auto-generated URL preview (read-only) |
| `link_to_page` | Reference to existing page |

### Sync & Special Blocks
| Type | Description |
|------|-------------|
| `synced_block` | Content that mirrors between locations |
| `template` | Reusable block templates (deprecated) |

## Block Properties by Type

### Text-based Blocks
```json
{
  "type": "paragraph",
  "paragraph": {
    "rich_text": [...],
    "color": "default"
  }
}
```

### Code Blocks
```json
{
  "type": "code",
  "code": {
    "rich_text": [...],
    "language": "typescript",
    "caption": [...]
  }
}
```

### To-Do Blocks
```json
{
  "type": "to_do",
  "to_do": {
    "rich_text": [...],
    "checked": false,
    "color": "default"
  }
}
```

### Media Blocks
```json
{
  "type": "image",
  "image": {
    "type": "external",
    "external": {
      "url": "https://..."
    },
    "caption": [...]
  }
}
```

### Table Blocks
```json
{
  "type": "table",
  "table": {
    "table_width": 3,
    "has_column_header": true,
    "has_row_header": false
  }
}
```

## Color Options

Available for most text-based blocks:
- `default`, `gray`, `brown`, `orange`, `yellow`, `green`, `blue`, `purple`, `pink`, `red`
- Background variants: `gray_background`, `brown_background`, etc.

## API Limitations

- `table_width` is immutable post-creation
- `link_preview` blocks are read-only
- Synced block content updates are unsupported via API
- Template block creation deprecated (March 2023)
- Maximum 100 blocks per append request
- Maximum 2 levels of nesting per request
