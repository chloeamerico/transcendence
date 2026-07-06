import { FastifyInstance } from 'fastify';
import { RATE_LIMIT_MAX_REQUESTS } from './apiAuth.js';

export function registerApiDocs(app: FastifyInstance) {
  // Minimal public API documentation endpoint.
  app.get('/api', async (_request, reply) => {
    return reply.status(200).send({
      message: "Public API Documentation",
      documentation: {
        path: "/api",
        authentication: "none",
        jsonCurl: 'curl -k -s "https://localhost:8083/api"',
        textPath: "/api/docs",
        textCurl: 'curl -k -s "https://localhost:8083/api/docs"',
        textButton: "The web application also provides a button to open the text documentation."
      },
      protectedRoutesAuthentication: {
        appliesTo: "/api/ai/*",
        type: "api-key header",
        header: "api-key",
        example: 'curl -k -H "api-key:YOUR_API_KEY" '
          + '"https://localhost:8083/api/ai/tools"'
      },
      curlNote: "Curl examples are returned inside JSON. If you see \\\" "
        + "in the output, type normal quotes in your terminal, or use jq -r.",
      rateLimit: {
        window: "60 seconds",
        maxRequests: RATE_LIMIT_MAX_REQUESTS,
        scope: "per API key",
        exceededStatus: 429
      },
      statusCodes: {
        200: "OK - request successful",
        201: "Created - personal AI tool created successfully",
        400: "Bad Request - invalid body, query parameters, import body or export format",
        401: "Unauthorized - missing or invalid API key",
        404: "Not Found - requested tool slug not found",
        409: "Conflict - personal tool slug already exists for this API user",
        429: "Too Many Requests - rate limit exceeded",
        500: "Internal Server Error - unexpected backend error"
      },
      endpoints: [
        {
          method: "GET",
          path: "/api/ai/tools",
          description: "Returns official AI tools and the authenticated user's "
            + "personal tools.",
          querySyntax: "Use ? for the first query parameter, "
            + "then & for the next ones.",
          query: {
            search: "optional string, filters by slug, name, provider "
              + "or shortDescription",
            category: "optional string, filters by category",
            limit: "optional number, max 100, default 50",
            offset: "optional number, default 0"
          },
          example: "/api/ai/tools?search=chatgpt&category=chatbot"
            + "&limit=5&offset=0"
        },
        {
          method: "GET",
          path: "/api/ai/tools/export",
          description: "Exports only the authenticated user's personal tools.",
          query: {
            format: "optional string: json, csv or xml. Default json"
          },
          curlExamples: [
            'curl -k -s -H "api-key:YOUR_API_KEY" "https://localhost:8083/api/ai/tools/export?format=json"',
            'curl -k -s -H "api-key:YOUR_API_KEY" "https://localhost:8083/api/ai/tools/export?format=csv"',
            'curl -k -s -H "api-key:YOUR_API_KEY" "https://localhost:8083/api/ai/tools/export?format=xml"'
          ]
        },
        {
          method: "POST",
          path: "/api/ai/tools/import",
          description: "Imports personal tools for the owner of the API key.",
          body: {
            tools: "required array of personal AI tools, maximum 100"
          },
          responseMessages: {
            success: "all tools were created",
            partial_success: "some tools were created and some failed",
            failed: "no tool was created"
          },
          example: {
            tools: [
              {
                slug: "imported-tool-1",
                name: "Imported Tool 1",
                provider: "Custom",
                shortDescription: "First imported personal AI tool",
                categories: ["demo"]
              },
              {
                slug: "imported-tool-2",
                name: "Imported Tool 2",
                provider: "Custom",
                shortDescription: "Second imported personal AI tool",
                categories: ["demo", "test"]
              }
            ]
          },
          curlExample: 'curl -k -s -X POST '
            + '-H "api-key:YOUR_API_KEY" '
            + '-H "Content-Type: application/json" '
            + '-d \'{"tools":[{"slug":"imported-tool-1",'
            + '"name":"Imported Tool 1","provider":"Custom",'
            + '"shortDescription":"First imported personal AI tool",'
            + '"categories":["demo"]},{"slug":"imported-tool-2",'
            + '"name":"Imported Tool 2","provider":"Custom",'
            + '"shortDescription":"Second imported personal AI tool",'
            + '"categories":["demo","test"]}]}\' '
            + '"https://localhost:8083/api/ai/tools/import"'
        },
        {
          method: "GET",
          path: "/api/ai/tools/:slug",
          description: "Looks up one official or personal tool by slug.",
          params: {
            slug: "tool slug"
          },
          curlExample: 'curl -k -s '
            + '-H "api-key:YOUR_API_KEY" '
            + '"https://localhost:8083/api/ai/tools/chatgpt"'
        },
        {
          method: "POST",
          path: "/api/ai/tools",
          description: "Creates a personal tool linked to the owner of the "
            + "API key. It does not create an official catalogue tool.",
          body: {
            slug: "required string",
            name: "optional string",
            provider: "optional string",
            shortDescription: "optional string",
            categories: "optional string[]"
          },
          example: {
            slug: "my-tool",
            name: "My Tool",
            provider: "Custom",
            shortDescription: "Personal AI tool",
            categories: ["chatbot"]
          },
          curlExample: 'curl -k -s -X POST '
            + '-H "api-key:YOUR_API_KEY" '
            + '-H "Content-Type: application/json" '
            + '-d \'{"slug":"my-tool","name":"My Tool",'
            + '"provider":"Custom",'
            + '"shortDescription":"Personal AI tool",'
            + '"categories":["chatbot"]}\' '
            + '"https://localhost:8083/api/ai/tools"'
        },
        {
          method: "PUT",
          path: "/api/ai/tools/:slug",
          description: "Updates only a personal tool owned by the API key user.",
          params: {
            slug: "personal tool slug"
          },
          body: {
            name: "optional string",
            provider: "optional string",
            shortDescription: "optional string",
            categories: "optional string[]"
          },
          example: {
            name: "My Updated Tool",
            provider: "Updated Provider",
            shortDescription: "Updated during the API demo",
            categories: ["chatbot", "demo"]
          },
          curlExample: 'curl -k -s -X PUT '
            + '-H "api-key:YOUR_API_KEY" '
            + '-H "Content-Type: application/json" '
            + '-d \'{"name":"My Updated Tool",'
            + '"provider":"Updated Provider",'
            + '"shortDescription":"Updated during the API demo",'
            + '"categories":["chatbot","demo"]}\' '
            + '"https://localhost:8083/api/ai/tools/my-tool"'
        },
        {
          method: "DELETE",
          path: "/api/ai/tools/:slug",
          description: "Soft deletes only a personal tool owned by the "
            + "API key user.",
          params: {
            slug: "personal tool slug"
          },
          curlExample: 'curl -k -s -X DELETE '
            + '-H "api-key:YOUR_API_KEY" '
            + '"https://localhost:8083/api/ai/tools/my-tool"'
        },
        {
          method: "POST",
          path: "/back/api-key",
          description: "Generate an API key for the currently logged-in user. "
            + "Requires a valid session cookie.",
          authentication: "session cookie"
        }
      ]
    })
  })

  app.get('/api/docs', async (_req, rep) => {
    return rep
      .type('text/plain')
      .status(200)
      .send(`Public API Documentation

Base URL:
https://localhost:8083

Documentation:
GET /api
GET /api/docs

Curl documentation access:
curl -k -s "https://localhost:8083/api"
curl -k -s "https://localhost:8083/api/docs"

The web application also provides a button to open the text documentation.

Authentication:
All /api/ai/* endpoints require an API key.

Header:
api-key: YOUR_API_KEY

Generate an API key:
POST /back/api-key
This route requires a logged-in session cookie.

Rate limit:
100 requests per minute per API key.
If the limit is exceeded, the API returns HTTP 429.

Endpoints:

1. GET /api/ai/tools
Returns official AI tools and your personal tools.

Query parameters:
- search: optional string, filters by slug, name, provider or short description
- category: optional string, filters by category
- limit: optional number, default 50, maximum 100
- offset: optional number, default 0

Example:
curl -k -s -H "api-key:YOUR_API_KEY" "https://localhost:8083/api/ai/tools?search=chatgpt&limit=5&offset=0"

2. GET /api/ai/tools/export
Exports only your personal tools.

Query parameters:
- format: optional string, json, csv or xml. Default json

Examples:
curl -k -s -H "api-key:YOUR_API_KEY" "https://localhost:8083/api/ai/tools/export?format=json"
curl -k -s -H "api-key:YOUR_API_KEY" "https://localhost:8083/api/ai/tools/export?format=csv"
curl -k -s -H "api-key:YOUR_API_KEY" "https://localhost:8083/api/ai/tools/export?format=xml"

3. POST /api/ai/tools/import
Imports personal tools for the owner of the API key.

Body:
{
  "tools": [
    {
      "slug": "imported-tool-1",
      "name": "Imported Tool 1",
      "provider": "Custom",
      "shortDescription": "First imported personal AI tool",
      "categories": ["demo"]
    },
    {
      "slug": "imported-tool-2",
      "name": "Imported Tool 2",
      "provider": "Custom",
      "shortDescription": "Second imported personal AI tool",
      "categories": ["demo", "test"]
    }
  ]
}

Response messages:
- success: all tools were created
- partial_success: some tools were created and some failed
- failed: no tool was created

Example:
curl -k -s -X POST -H "api-key:YOUR_API_KEY" -H "Content-Type: application/json" -d '{"tools":[{"slug":"imported-tool-1","name":"Imported Tool 1","provider":"Custom","shortDescription":"First imported personal AI tool","categories":["demo"]},{"slug":"imported-tool-2","name":"Imported Tool 2","provider":"Custom","shortDescription":"Second imported personal AI tool","categories":["demo","test"]}]}' "https://localhost:8083/api/ai/tools/import"

4. GET /api/ai/tools/:slug
Looks up one official or personal tool by slug.

Example:
curl -k -s -H "api-key:YOUR_API_KEY" "https://localhost:8083/api/ai/tools/chatgpt"

5. POST /api/ai/tools
Creates a personal tool linked to the owner of the API key.
It does not create an official catalogue tool.

Body:
{
  "slug": "my-tool",
  "name": "My Tool",
  "provider": "Custom",
  "shortDescription": "Personal AI tool",
  "categories": ["chatbot"]
}

Example:
curl -k -s -X POST -H "api-key:YOUR_API_KEY" -H "Content-Type: application/json" -d '{"slug":"my-tool","name":"My Tool","provider":"Custom","shortDescription":"Personal AI tool","categories":["chatbot"]}' "https://localhost:8083/api/ai/tools"

6. PUT /api/ai/tools/:slug
Updates only a personal tool owned by the API key user.

Body:
{
  "name": "My Updated Tool",
  "provider": "Updated Provider",
  "shortDescription": "Updated during the API demo",
  "categories": ["chatbot", "demo"]
}

Example:
curl -k -s -X PUT -H "api-key:YOUR_API_KEY" -H "Content-Type: application/json" -d '{"name":"My Updated Tool","provider":"Updated Provider","shortDescription":"Updated during the API demo","categories":["chatbot","demo"]}' "https://localhost:8083/api/ai/tools/my-tool"

7. DELETE /api/ai/tools/:slug
Soft deletes only a personal tool owned by the API key user.

Example:
curl -k -s -X DELETE -H "api-key:YOUR_API_KEY" "https://localhost:8083/api/ai/tools/my-tool"


HTTP status codes:

200 OK
The request succeeded.
Used for GET, PUT, DELETE, export and import responses.

201 Created
A personal AI tool was created successfully.
Used for POST /api/ai/tools.

400 Bad Request
The request is invalid.
Used for invalid body, invalid query parameters, invalid import body or unsupported export format.

401 Unauthorized
The API key is missing or invalid.

404 Not Found
The requested tool slug was not found.

409 Conflict
A personal tool with this slug already exists for this API user.

429 Too Many Requests
The rate limit was exceeded.

500 Internal Server Error
An unexpected backend error occurred.
`)
  })
}
