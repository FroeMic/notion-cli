# Notion File Upload Endpoints

## Overview

File uploads follow a multi-step process:
1. Create a file upload object
2. Send file content
3. Complete the upload (for multi-part uploads)
4. Reference the upload in pages/blocks

## Create a File Upload

**POST** `/v1/file_uploads`

Initializes a file upload.

### Parameters
| Parameter | Required | Description |
|-----------|----------|-------------|
| `mode` | No | `single_part` (default), `multi_part`, or `external_url` |
| `filename` | Conditional | Required for `multi_part` mode (max 900 bytes) |
| `content_type` | Recommended | MIME type (e.g., `application/pdf`) |
| `number_of_parts` | multi_part only | Range: 1-10,000 |
| `external_url` | external_url only | HTTPS URL of publicly accessible file |

### Example Requests

Single-part upload:
```json
{
  "mode": "single_part"
}
```

Multi-part upload (files > 20MB):
```json
{
  "mode": "multi_part",
  "filename": "large-file.zip",
  "content_type": "application/zip",
  "number_of_parts": 5
}
```

External URL import:
```json
{
  "mode": "external_url",
  "external_url": "https://example.com/file.pdf"
}
```

### Response
Returns file upload object with `status: "pending"`:
```json
{
  "object": "file_upload",
  "id": "uuid",
  "status": "pending",
  "created_time": "2024-01-01T00:00:00.000Z",
  "filename": "file.pdf",
  "content_type": "application/pdf"
}
```

---

## Send File Content

**POST** `/v1/file_uploads/{file_upload_id}/send`

Transmits file contents to Notion.

### Important Notes
- Uses `multipart/form-data` (unique to this endpoint)
- Maximum filename: 900 bytes
- Files over 20MB must be split into parts
- Parts can upload concurrently and out-of-order

### Parameters
| Parameter | Required | Description |
|-----------|----------|-------------|
| `file` | Yes | Binary file contents |
| `part_number` | For multi-part | Integer 1-10,000 |

### Example (cURL)
```bash
curl -X POST "https://api.notion.com/v1/file_uploads/{id}/send" \
  -H "Authorization: Bearer $NOTION_TOKEN" \
  -H "Notion-Version: 2025-09-03" \
  -F "file=@/path/to/file.pdf"
```

For multi-part:
```bash
curl -X POST "https://api.notion.com/v1/file_uploads/{id}/send" \
  -H "Authorization: Bearer $NOTION_TOKEN" \
  -H "Notion-Version: 2025-09-03" \
  -F "file=@/path/to/part1.bin" \
  -F "part_number=1"
```

---

## Complete a File Upload

**POST** `/v1/file_uploads/{file_upload_id}/complete`

Finalizes a multi-part upload after all parts are sent.

### Parameters
| Parameter | Location | Description |
|-----------|----------|-------------|
| `file_upload_id` | path | File upload UUID |

### Response
Returns completed file upload object:
```json
{
  "object": "file_upload",
  "id": "uuid",
  "status": "uploaded",
  "filename": "large-file.zip",
  "content_type": "application/zip",
  "size": 104857600
}
```

### Status Values
| Status | Description |
|--------|-------------|
| `pending` | Upload initialized, awaiting content |
| `uploaded` | Successfully uploaded |
| `expired` | Upload expired before completion |
| `failed` | Upload failed |

---

## Using File Uploads

Reference completed uploads in pages and blocks:

### In Page Properties
```json
{
  "properties": {
    "Files": {
      "files": [
        {
          "type": "file_upload",
          "name": "document.pdf",
          "file_upload": { "id": "file-upload-uuid" }
        }
      ]
    }
  }
}
```

### In Blocks
```json
{
  "type": "file",
  "file": {
    "type": "file_upload",
    "file_upload": { "id": "file-upload-uuid" },
    "caption": []
  }
}
```

### In Page Icons/Covers
```json
{
  "icon": {
    "type": "file_upload",
    "file_upload": { "id": "file-upload-uuid" }
  }
}
```

---

## File Type Comparison

| Type | Use Case | URL Behavior |
|------|----------|--------------|
| `file` | Notion-hosted (user uploaded) | Expires after 1 hour |
| `file_upload` | API uploaded | Referenced by ID |
| `external` | Externally hosted | Permanent URL |

For `file` type URLs, always refetch to get fresh access tokens.
