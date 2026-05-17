/**
 * Swagger/OpenAPI Documentation for Mascotas API
 * This file contains the complete API specification
 * 
 * Access documentation at: /api/docs
 * Download OpenAPI JSON at: /api/openapi.json
 */

export const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'Mascotas Trux API',
    description: 'API for reporting lost pets and adoption listings in Trujillo, Peru',
    version: '1.0.0',
    contact: {
      name: 'Support',
      email: 'support@mascotas-trux.pe',
    },
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Development server',
    },
    {
      url: 'https://api.mascotas-trux.pe',
      description: 'Production server',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          phone: { type: 'string' },
          avatar: { type: 'string', format: 'uri' },
          bio: { type: 'string' },
          role: { type: 'string', enum: ['citizen', 'admin'] },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      Pet: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          userId: { type: 'integer' },
          type: { type: 'string', enum: ['dog', 'cat', 'bird', 'other'] },
          gender: { type: 'string', enum: ['male', 'female', 'unknown'] },
          size: { type: 'string', enum: ['small', 'medium', 'large'] },
          primaryColor: { type: 'string' },
          status: { type: 'string', enum: ['lost', 'found', 'adoption'] },
          description: { type: 'string' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
          images: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'integer' },
                imageUrl: { type: 'string', format: 'uri' },
                isMain: { type: 'boolean' },
              },
            },
          },
          location: {
            type: 'object',
            properties: {
              district: { type: 'string' },
              address: { type: 'string' },
              latitude: { type: 'number' },
              longitude: { type: 'number' },
            },
          },
        },
      },
      Message: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          senderId: { type: 'integer' },
          receiverId: { type: 'integer' },
          text: { type: 'string' },
          petId: { type: 'integer' },
          isRead: { type: 'boolean' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      Favorite: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          userId: { type: 'integer' },
          petId: { type: 'integer' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      Notification: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          userId: { type: 'integer' },
          type: { type: 'string', enum: ['message', 'favorite_pet', 'pet_found'] },
          title: { type: 'string' },
          message: { type: 'string' },
          petId: { type: 'integer' },
          isRead: { type: 'boolean' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          error: { type: 'string' },
          status: { type: 'integer' },
        },
      },
    },
  },
  paths: {
    '/api/auth/register': {
      post: {
        summary: 'User Registration',
        tags: ['Authentication'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', minLength: 6 },
                  name: { type: 'string' },
                },
                required: ['email', 'password', 'name'],
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'User registered successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    token: { type: 'string' },
                    user: { $ref: '#/components/schemas/User' },
                  },
                },
              },
            },
          },
          '400': { description: 'Invalid input' },
          '409': { description: 'Email already exists' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        summary: 'User Login',
        tags: ['Authentication'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' },
                },
                required: ['email', 'password'],
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Login successful',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    token: { type: 'string' },
                    user: { $ref: '#/components/schemas/User' },
                  },
                },
              },
            },
          },
          '401': { description: 'Invalid credentials' },
        },
      },
    },
    '/api/auth/me': {
      get: {
        summary: 'Get Current User',
        tags: ['Authentication'],
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Current user data',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/User' },
              },
            },
          },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/api/pets': {
      get: {
        summary: 'List Pets',
        tags: ['Pets'],
        parameters: [
          {
            name: 'status',
            in: 'query',
            schema: { type: 'string', enum: ['lost', 'found', 'adoption'] },
          },
          {
            name: 'type',
            in: 'query',
            schema: { type: 'string', enum: ['dog', 'cat', 'bird', 'other'] },
          },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
        ],
        responses: {
          '200': {
            description: 'List of pets',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Pet' },
                },
              },
            },
          },
        },
      },
      post: {
        summary: 'Create Pet',
        tags: ['Pets'],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  type: { type: 'string', enum: ['dog', 'cat', 'bird', 'other'] },
                  gender: { type: 'string', enum: ['male', 'female', 'unknown'] },
                  size: { type: 'string', enum: ['small', 'medium', 'large'] },
                  primaryColor: { type: 'string' },
                  status: { type: 'string', enum: ['lost', 'found', 'adoption'] },
                  description: { type: 'string' },
                  location: {
                    type: 'object',
                    properties: {
                      district: { type: 'string' },
                      address: { type: 'string' },
                      latitude: { type: 'number' },
                      longitude: { type: 'number' },
                    },
                  },
                  imageUrls: { type: 'array', items: { type: 'string' } },
                },
                required: ['type', 'status', 'location'],
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Pet created',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Pet' },
              },
            },
          },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/api/pets/{id}': {
      get: {
        summary: 'Get Pet by ID',
        tags: ['Pets'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          '200': {
            description: 'Pet data',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Pet' },
              },
            },
          },
          '404': { description: 'Pet not found' },
        },
      },
      put: {
        summary: 'Update Pet',
        tags: ['Pets'],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  description: { type: 'string' },
                  status: { type: 'string', enum: ['lost', 'found', 'adoption'] },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Pet updated',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Pet' },
              },
            },
          },
          '401': { description: 'Unauthorized' },
          '404': { description: 'Pet not found' },
        },
      },
      delete: {
        summary: 'Delete Pet',
        tags: ['Pets'],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          '200': { description: 'Pet deleted' },
          '401': { description: 'Unauthorized' },
          '404': { description: 'Pet not found' },
        },
      },
    },
    '/api/messages': {
      get: {
        summary: 'Get Conversation Messages',
        tags: ['Messages'],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'conversationWith', in: 'query', required: true, schema: { type: 'integer' } },
        ],
        responses: {
          '200': {
            description: 'List of messages',
            content: {
              'application/json': {
                schema: { type: 'array', items: { $ref: '#/components/schemas/Message' } },
              },
            },
          },
          '401': { description: 'Unauthorized' },
        },
      },
      post: {
        summary: 'Send Message',
        tags: ['Messages'],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  receiverId: { type: 'integer' },
                  text: { type: 'string' },
                  petId: { type: 'integer' },
                },
                required: ['receiverId', 'text'],
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Message sent',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Message' },
              },
            },
          },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/api/favorites': {
      get: {
        summary: 'Get User Favorites',
        tags: ['Favorites'],
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'List of favorite pets',
            content: {
              'application/json': {
                schema: { type: 'array', items: { $ref: '#/components/schemas/Pet' } },
              },
            },
          },
          '401': { description: 'Unauthorized' },
        },
      },
      post: {
        summary: 'Add Favorite',
        tags: ['Favorites'],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: { petId: { type: 'integer' } },
                required: ['petId'],
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Favorite added',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Favorite' },
              },
            },
          },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/api/favorites/{petId}': {
      delete: {
        summary: 'Remove Favorite',
        tags: ['Favorites'],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'petId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          '200': { description: 'Favorite removed' },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/api/notifications': {
      get: {
        summary: 'Get Notifications',
        tags: ['Notifications'],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'unreadOnly', in: 'query', schema: { type: 'boolean', default: false } },
        ],
        responses: {
          '200': {
            description: 'List of notifications',
            content: {
              'application/json': {
                schema: { type: 'array', items: { $ref: '#/components/schemas/Notification' } },
              },
            },
          },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/api/users/profile': {
      get: {
        summary: 'Get User Profile',
        tags: ['Users'],
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'User profile',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/User' },
              },
            },
          },
          '401': { description: 'Unauthorized' },
        },
      },
      put: {
        summary: 'Update User Profile',
        tags: ['Users'],
        security: [{ bearerAuth: [] }],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  phone: { type: 'string' },
                  avatar: { type: 'string', format: 'uri' },
                  bio: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Profile updated',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/User' },
              },
            },
          },
          '401': { description: 'Unauthorized' },
        },
      },
    },
  },
}
