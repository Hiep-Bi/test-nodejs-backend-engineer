# Problem 5: A Crude Server

ExpressJS backend server with CRUD operations built with TypeScript.

## Features

- Create, Read, Update, Delete operations for resources
- Filtering and pagination support
- SQLite database for data persistence
- TypeScript for type safety
- RESTful API design

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn

## Installation

1. Install dependencies:
```bash
npm install
```

## Configuration

The server uses SQLite database which will be created automatically on first run. The database file `database.db` will be created in the project root directory.

Default port: 3000 (can be changed via PORT environment variable)

## Running the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm run build
npm start
```

## API Endpoints

Base URL: `http://localhost:3000/api/resources`

### Create Resource
- **POST** `/api/resources`
- Body:
```json
{
  "name": "Resource Name",
  "description": "Optional description",
  "status": "Optional status"
}
```

### List Resources
- **GET** `/api/resources`
- Query parameters:
  - `status` (optional): Filter by status
  - `name` (optional): Filter by name (partial match)
  - `limit` (optional): Number of results to return
  - `offset` (optional): Number of results to skip

Example: `GET /api/resources?status=active&limit=10&offset=0`

### Get Resource Details
- **GET** `/api/resources/:id`

### Update Resource
- **PUT** `/api/resources/:id`
- Body (all fields optional):
```json
{
  "name": "Updated Name",
  "description": "Updated description",
  "status": "Updated status"
}
```

### Delete Resource
- **DELETE** `/api/resources/:id`

## Example Usage

```bash
# Create a resource
curl -X POST http://localhost:3000/api/resources \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Resource", "description": "A test resource", "status": "active"}'

# List all resources
curl http://localhost:3000/api/resources

# Get specific resource
curl http://localhost:3000/api/resources/1

# Update resource
curl -X PUT http://localhost:3000/api/resources/1 \
  -H "Content-Type: application/json" \
  -d '{"status": "inactive"}'

# Delete resource
curl -X DELETE http://localhost:3000/api/resources/1
```

## Project Structure

```
problem5/
├── src/
│   ├── index.ts          # Main server file
│   ├── database.ts       # Database operations
│   ├── types.ts          # TypeScript interfaces
│   └── routes/
│       └── resourceRoutes.ts  # API routes
├── dist/                 # Compiled JavaScript (generated)
├── package.json
├── tsconfig.json
└── README.md
```

## Database Schema

The `resources` table has the following structure:
- id: INTEGER (Primary Key, Auto Increment)
- name: TEXT (Required)
- description: TEXT (Optional)
- status: TEXT (Optional)
- createdAt: DATETIME (Auto-generated)
- updatedAt: DATETIME (Auto-updated)

