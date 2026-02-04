# Notion Database Properties

## Overview

Data source properties define the schema of databases and render as columns in Notion UI. Each property object contains:
- `id`: Unique identifier (often auto-generated)
- `name`: Display name
- `description`: Optional description
- `type`: Property type enum
- Type-specific configuration object

## Property Types (23 Total)

### Simple Types (No Configuration Required)

| Type | Description |
|------|-------------|
| `title` | Required; one per database; controls page titles |
| `rich_text` | Text content columns |
| `checkbox` | Boolean values |
| `date` | Date values |
| `email` | Email address fields |
| `phone_number` | Phone number fields |
| `url` | Hyperlink fields |
| `files` | File attachments |
| `people` | Person mentions |
| `created_time` | Auto-populated creation timestamp |
| `created_by` | Auto-populated creator |
| `last_edited_time` | Auto-populated edit timestamp |
| `last_edited_by` | Auto-populated last editor |

### Number Property

Supports 40+ formats including currencies.

```json
{
  "type": "number",
  "number": {
    "format": "dollar"
  }
}
```

Formats: `number`, `number_with_commas`, `percent`, `dollar`, `euro`, `pound`, `yen`, etc.

### Select Property

Single selection from predefined options.

```json
{
  "type": "select",
  "select": {
    "options": [
      { "id": "uuid", "name": "Option A", "color": "blue" },
      { "id": "uuid", "name": "Option B", "color": "red" }
    ]
  }
}
```

### Multi-Select Property

Multiple selections allowed.

```json
{
  "type": "multi_select",
  "multi_select": {
    "options": [
      { "id": "uuid", "name": "Tag A", "color": "green" },
      { "id": "uuid", "name": "Tag B", "color": "yellow" }
    ]
  }
}
```

### Status Property

Predefined status options grouped into categories.
**Note:** Cannot be created or updated via API; modify through Notion UI only.

```json
{
  "type": "status",
  "status": {
    "options": [...],
    "groups": [
      { "name": "To-do", "option_ids": [...] },
      { "name": "In progress", "option_ids": [...] },
      { "name": "Complete", "option_ids": [...] }
    ]
  }
}
```

### Formula Property

Computed values using expression syntax. Cannot be edited via API.

```json
{
  "type": "formula",
  "formula": {
    "expression": "prop(\"Price\") * prop(\"Quantity\")"
  }
}
```

### Relation Property

References pages from other databases.

```json
{
  "type": "relation",
  "relation": {
    "database_id": "uuid",
    "type": "single_property",
    "single_property": {}
  }
}
```

Or for dual relations:
```json
{
  "type": "relation",
  "relation": {
    "database_id": "uuid",
    "type": "dual_property",
    "dual_property": {
      "synced_property_name": "Related Items",
      "synced_property_id": "uuid"
    }
  }
}
```

### Rollup Property

Aggregates related data.

```json
{
  "type": "rollup",
  "rollup": {
    "relation_property_name": "Tasks",
    "relation_property_id": "uuid",
    "rollup_property_name": "Status",
    "rollup_property_id": "uuid",
    "function": "count"
  }
}
```

Functions: `count`, `count_values`, `sum`, `average`, `min`, `max`, `date_range`, `show_original`, etc.

### Unique ID Property

Auto-incremented identifiers with optional prefix.

```json
{
  "type": "unique_id",
  "unique_id": {
    "prefix": "TASK"
  }
}
```

### Place Property

Location data with coordinates for Map view.

```json
{
  "type": "place",
  "place": {}
}
```

## Critical Constraints

- Every database **requires exactly one** title property
- Status properties cannot be created/updated via API
- Relation properties need both databases shared with integration
- Multi-select and select option names must be unique (case-insensitive)
- Option colors cannot be modified via API, only names and IDs

---

# Page Property Values

## Structure

Every page property value contains:
- `id`: Unique identifier (remains constant even if name changes)
- `type`: Property category
- Type-specific value object

## Reading Property Values

### Simple Values
```json
{ "checkbox": true }
{ "number": 42 }
{ "email": "user@example.com" }
{ "phone_number": "415-867-5309" }
{ "url": "https://example.com" }
```

### Title and Rich Text
```json
{
  "title": [
    {
      "type": "text",
      "text": { "content": "Page Title" },
      "plain_text": "Page Title"
    }
  ]
}
```

### Date
```json
{
  "date": {
    "start": "2024-01-01",
    "end": "2024-01-31",
    "time_zone": "America/New_York"
  }
}
```

### Select
```json
{
  "select": {
    "id": "uuid",
    "name": "Option A",
    "color": "blue"
  }
}
```

### Multi-Select
```json
{
  "multi_select": [
    { "id": "uuid", "name": "Tag A", "color": "green" },
    { "id": "uuid", "name": "Tag B", "color": "yellow" }
  ]
}
```

### Relation
```json
{
  "relation": [
    { "id": "page-uuid-1" },
    { "id": "page-uuid-2" }
  ]
}
```

### People
```json
{
  "people": [
    { "id": "user-uuid", "object": "user" }
  ]
}
```

### Files
```json
{
  "files": [
    {
      "type": "external",
      "name": "file.pdf",
      "external": { "url": "https://..." }
    }
  ]
}
```

## Read-Only Properties

These cannot be modified via API:
- `created_time`
- `created_by`
- `last_edited_time`
- `last_edited_by`
- `formula`
- `rollup`
- `unique_id`

## Pagination

Properties exceeding 25 references (people, relation, rich_text, title) require the dedicated property item endpoint for complete data.
