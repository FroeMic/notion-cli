# Notion API Capabilities and Limits

## Integration Capabilities

Capabilities determine which endpoints can be accessed and what workspace content is visible. Configure via the integrations dashboard.

**Key limitation:** If a user loses edit access to a page where they added an integration, that integration will also only have read access, regardless of the capabilities it was created with.

### Content Capabilities
| Capability | Description |
|------------|-------------|
| Read content | Retrieve existing workspace data |
| Update content | Modify existing resources |
| Insert content | Create new resources |

When an integration receives access to a Notion page or database, it can read and write to both that resource and its children.

### Comment Capabilities
| Capability | Description |
|------------|-------------|
| Read comments | Access to retrieve comments |
| Insert comments | Permission to create comments |

### User Information Levels
- No user information (minimal disclosure)
- User information without email addresses
- User information with email addresses (full access)

## Rate Limits

| Limit | Value |
|-------|-------|
| Request rate | 3 requests per second (average) |
| Error response | HTTP 429 with `"rate_limited"` code |
| Retry header | `Retry-After` specifies wait time in seconds |

Some traffic spikes beyond the average are permitted. Notion may adjust limits based on demand.

## Size Constraints

### Payload Limits
| Limit | Value |
|-------|-------|
| Block elements per request | 1000 |
| Overall payload size | 500KB |
| Data source schema | 50KB recommended max |

### Property Value Limits
| Type | Limit |
|------|-------|
| Text content | 2000 characters |
| URLs | 2000 characters |
| Link URLs | 2000 characters |
| Equations | 1000 characters |
| Emails | 200 characters |
| Phone numbers | 200 characters |
| Block arrays | 100 elements |
| Multi-select options | 100 options |
| Relations | 100 related pages |
| People mentions | 100 users |
| Rich text items | 100 per array |

### Page Property Retrieval
- Maximum 25 inline page or person references per property via Retrieve Page endpoint
- Use dedicated property item endpoint for properties exceeding this threshold

## Recommended Handling
- Implement queue-based request management
- Monitor HTTP 429 responses
- Respect `Retry-After` headers
- Test with oversized parameters to verify error handling
- Use exponential backoff for retries
