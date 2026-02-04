# Notion Rich Text Objects

## Core Structure

Rich text objects represent styled and formatted content in Notion blocks.

| Field | Type | Description |
|-------|------|-------------|
| `type` | string | `"text"`, `"mention"`, or `"equation"` |
| `{type}` | object | Type-specific configuration |
| `annotations` | object | Styling properties |
| `plain_text` | string | Unformatted text (read-only) |
| `href` | string | Optional URL for links |

## Annotations Object

| Property | Type | Description |
|----------|------|-------------|
| `bold` | boolean | Bold text |
| `italic` | boolean | Italic text |
| `strikethrough` | boolean | Strikethrough text |
| `underline` | boolean | Underlined text |
| `code` | boolean | Inline code styling |
| `color` | string | Text or background color |

### Color Values
- Text: `default`, `gray`, `brown`, `orange`, `yellow`, `green`, `blue`, `purple`, `pink`, `red`
- Background: `gray_background`, `brown_background`, etc.

## Rich Text Types

### Text Objects

Basic text content with optional links.

```json
{
  "type": "text",
  "text": {
    "content": "Hello, world!",
    "link": {
      "url": "https://example.com"
    }
  },
  "annotations": {
    "bold": false,
    "italic": false,
    "strikethrough": false,
    "underline": false,
    "code": false,
    "color": "default"
  },
  "plain_text": "Hello, world!",
  "href": "https://example.com"
}
```

### Equation Objects

Inline LaTeX equations.

```json
{
  "type": "equation",
  "equation": {
    "expression": "E = mc^2"
  },
  "annotations": {...},
  "plain_text": "E = mc^2",
  "href": null
}
```

### Mention Objects

Reference external entities. Six subtypes:

#### Database Mention
```json
{
  "type": "mention",
  "mention": {
    "type": "database",
    "database": {
      "id": "database-uuid"
    }
  }
}
```

#### Page Mention
```json
{
  "type": "mention",
  "mention": {
    "type": "page",
    "page": {
      "id": "page-uuid"
    }
  }
}
```

#### User Mention
```json
{
  "type": "mention",
  "mention": {
    "type": "user",
    "user": {
      "id": "user-uuid",
      "object": "user"
    }
  }
}
```

#### Date Mention
```json
{
  "type": "mention",
  "mention": {
    "type": "date",
    "date": {
      "start": "2024-01-01",
      "end": null,
      "time_zone": null
    }
  }
}
```

#### Link Preview Mention
```json
{
  "type": "mention",
  "mention": {
    "type": "link_preview",
    "link_preview": {
      "url": "https://example.com"
    }
  }
}
```

#### Template Mention
Placeholder values from template buttons:
- `today` / `now` for dates
- `me` for users

```json
{
  "type": "mention",
  "mention": {
    "type": "template_mention",
    "template_mention": {
      "type": "template_mention_date",
      "template_mention_date": "today"
    }
  }
}
```

## Access Limitations

If integrations lack permissions to referenced databases or pages:
- `plain_text` shows "Untitled"
- User mentions show "@Anonymous"
- Default annotations applied
