# Notion API Status Codes and Errors

## Success Code
| Status | Description |
|--------|-------------|
| 200 | Request successfully processed |

## Error Codes

| HTTP Status | Error Code | Description |
|-------------|------------|-------------|
| 400 | `invalid_json` | Request body cannot be decoded as JSON |
| 400 | `invalid_request_url` | The request URL format is invalid |
| 400 | `invalid_request` | The request type is not supported |
| 400 | `invalid_grant` | Authorization grant or refresh token is invalid/expired |
| 400 | `validation_error` | Request body doesn't match expected parameter schema |
| 400 | `missing_version` | Required `Notion-Version` header is absent |
| 401 | `unauthorized` | Bearer token is not valid |
| 403 | `restricted_resource` | Token lacks permission for this operation |
| 404 | `object_not_found` | Resource doesn't exist or wasn't shared with integration |
| 409 | `conflict_error` | Transaction failed due to data collision |
| 429 | `rate_limited` | Request exceeds allowed rate limit threshold |
| 500 | `internal_server_error` | Unexpected error occurred on Notion's servers |
| 502 | `bad_gateway` | Notion encountered upstream connection issues |
| 503 | `service_unavailable` | Service unavailable or request exceeded 60-second timeout |
| 503 | `database_connection_unavailable` | Database is unavailable or unqueryable |
| 504 | `gateway_timeout` | Request timeout while processing |

## Error Response Format

All error responses include `code` and `message` properties:

```json
{
  "object": "error",
  "status": 400,
  "code": "validation_error",
  "message": "Description of the error"
}
```

## Error Handling Strategy

```typescript
// Example error hierarchy
class NotionApiError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string
  ) {
    super(message);
  }
}

class RateLimitError extends NotionApiError {
  constructor(public retryAfter: number, message: string) {
    super(429, 'rate_limited', message);
  }
}

class NotFoundError extends NotionApiError {
  constructor(message: string) {
    super(404, 'object_not_found', message);
  }
}

class ValidationError extends NotionApiError {
  constructor(message: string) {
    super(400, 'validation_error', message);
  }
}

class AuthenticationError extends NotionApiError {
  constructor(message: string) {
    super(401, 'unauthorized', message);
  }
}

class PermissionError extends NotionApiError {
  constructor(message: string) {
    super(403, 'restricted_resource', message);
  }
}
```
