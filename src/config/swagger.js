import swaggerJSDoc from "swagger-jsdoc";

const swaggerOptions = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Finance Dashboard API",
      version: "1.0.0",
      description:
        "Role-based finance dashboard backend with JWT authentication, records management, and analytics.",
    },
    servers: [{ url: "http://localhost:5000" }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
    tags: [
      { name: "Health" },
      { name: "Auth" },
      { name: "Users" },
      { name: "Records" },
      { name: "Summaries" },
    ],
    paths: {
      "/health": {
        get: {
          tags: ["Health"],
          summary: "Public health check",
          responses: {
            200: { description: "Service is healthy" },
          },
        },
      },
      "/api/health": {
        get: {
          tags: ["Health"],
          summary: "Authenticated health check",
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: "Authenticated service health" },
            401: { description: "Unauthorized" },
          },
        },
      },
      "/api/auth/register": {
        post: {
          tags: ["Auth"],
          summary: "Register a user",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["name", "email", "password"],
                  properties: {
                    name: { type: "string" },
                    email: { type: "string" },
                    password: { type: "string" },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: "User registered with access and refresh tokens",
            },
            409: { description: "Email already exists" },
          },
        },
      },
      "/api/auth/login": {
        post: {
          tags: ["Auth"],
          summary: "Login and receive JWT token",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["email", "password"],
                  properties: {
                    email: { type: "string" },
                    password: { type: "string" },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Login successful with access and refresh tokens",
            },
            401: { description: "Invalid credentials" },
          },
        },
      },
      "/api/auth/refresh": {
        post: {
          tags: ["Auth"],
          summary: "Rotate refresh token and issue new access token",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["refreshToken"],
                  properties: {
                    refreshToken: { type: "string" },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "Tokens rotated successfully" },
            401: { description: "Invalid refresh token" },
          },
        },
      },
      "/api/auth/me": {
        get: {
          tags: ["Auth"],
          summary: "Get current authenticated user",
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: "User profile" },
            401: { description: "Unauthorized" },
          },
        },
      },
      "/api/auth/logout": {
        post: {
          tags: ["Auth"],
          summary: "Logout from current session using refresh token",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["refreshToken"],
                  properties: {
                    refreshToken: { type: "string" },
                  },
                },
              },
            },
          },
          responses: {
            204: { description: "Session revoked" },
            401: { description: "Invalid refresh token" },
          },
        },
      },
      "/api/auth/logout-all": {
        post: {
          tags: ["Auth"],
          summary: "Logout from all active sessions",
          security: [{ bearerAuth: [] }],
          responses: {
            204: { description: "All sessions revoked" },
          },
        },
      },
      "/api/users": {
        get: {
          tags: ["Users"],
          summary: "List users (admin)",
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: "Users list" },
            403: { description: "Forbidden" },
          },
        },
        post: {
          tags: ["Users"],
          summary: "Create user (admin)",
          security: [{ bearerAuth: [] }],
          responses: {
            201: { description: "Created" },
            403: { description: "Forbidden" },
          },
        },
      },
      "/api/users/{id}": {
        get: {
          tags: ["Users"],
          summary: "Get user by id (admin)",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            200: { description: "User details" },
            404: { description: "User not found" },
          },
        },
        patch: {
          tags: ["Users"],
          summary: "Update user by id (admin)",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            200: { description: "User updated" },
            404: { description: "User not found" },
          },
        },
        delete: {
          tags: ["Users"],
          summary: "Delete user by id (admin)",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            204: { description: "User deleted" },
            404: { description: "User not found" },
          },
        },
      },
      "/api/records": {
        get: {
          tags: ["Records"],
          summary: "List records with pagination and search",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "type", in: "query", schema: { type: "string" } },
            { name: "category", in: "query", schema: { type: "string" } },
            { name: "search", in: "query", schema: { type: "string" } },
            { name: "minAmount", in: "query", schema: { type: "number" } },
            { name: "maxAmount", in: "query", schema: { type: "number" } },
            { name: "startDate", in: "query", schema: { type: "string" } },
            { name: "endDate", in: "query", schema: { type: "string" } },
            { name: "page", in: "query", schema: { type: "integer" } },
            { name: "limit", in: "query", schema: { type: "integer" } },
            { name: "sortBy", in: "query", schema: { type: "string" } },
            { name: "sortOrder", in: "query", schema: { type: "string" } },
          ],
          responses: {
            200: { description: "Records list" },
            403: { description: "Forbidden" },
          },
        },
        post: {
          tags: ["Records"],
          summary: "Create record",
          security: [{ bearerAuth: [] }],
          responses: {
            201: { description: "Record created" },
          },
        },
      },
      "/api/records/{id}": {
        get: {
          tags: ["Records"],
          summary: "Get record by id",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            200: { description: "Record details" },
            404: { description: "Record not found" },
          },
        },
        patch: {
          tags: ["Records"],
          summary: "Update record by id",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            200: { description: "Record updated" },
            404: { description: "Record not found" },
          },
        },
        delete: {
          tags: ["Records"],
          summary: "Soft delete record by id",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            204: { description: "Record deleted" },
            404: { description: "Record not found" },
          },
        },
      },
      "/api/summaries": {
        get: {
          tags: ["Summaries"],
          summary: "Get dashboard aggregates",
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: "Summary data" },
          },
        },
      },
    },
  },
  apis: [],
};

const swaggerSpec = swaggerJSDoc(swaggerOptions);

export default swaggerSpec;
