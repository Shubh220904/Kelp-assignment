# CSV to JSON Converter API

A production-ready Node.js/Express API that converts CSV files to JSON and stores them in PostgreSQL with custom parsing logic.

## Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Setup Instructions](#setup-instructions)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [Code Flow](#code-flow)
- [Assumptions](#assumptions)
- [Testing](#testing)

## Features

✅ **Custom CSV Parser** - No external CSV libraries used  
✅ **Dot Notation Support** - Handles nested properties (e.g., `name.firstName`, `address.city`)  
✅ **PostgreSQL Integration** - Stores data with proper schema mapping  
✅ **Age Distribution Report** - Calculates and displays age group statistics  
✅ **Scalable** - Handles 50,000+ records efficiently with batch processing  
✅ **Production Ready** - Clean code, modular architecture, unit tests  
✅ **API Documentation** - Swagger/OpenAPI integration  

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL (NeonDB)
- **Testing**: Jest
- **Documentation**: Swagger UI

## Project Structure

```
kelp/
├── src/
│   ├── config/
│   │   └── env.ts              # Environment configuration
│   ├── database/
│   │   └── index.ts            # PostgreSQL connection & initialization
│   ├── modules/
│   │   ├── csv/
│   │   │   └── CsvParser.ts    # Custom CSV parsing logic
│   │   └── users/
│   │       └── UserService.ts  # Business logic for user data
│   ├── utils/
│   │   └── objectUtils.ts      # Helper for nested object creation
│   ├── app.ts                  # Express app setup
│   ├── index.ts                # Entry point
│   └── swagger.ts              # API documentation config
├── tests/
│   └── csvParser.test.ts       # Unit tests for CSV parser
├── .env                        # Environment variables
├── package.json
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v16+)
- PostgreSQL database (or use the provided NeonDB connection)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd kelp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   
   Create/update `.env` file:
   ```env
   PORT=3000
   DATABASE_URL=postgresql://user:password@host:port/database
   CSV_FILE_PATH=./large_users.csv
   ```

4. **Run the application**
   ```bash
   npm start
   ```

5. **Run tests**
   ```bash
   npm test
   ```

## Usage

### Starting the Server
```bash
npm start
```

The server will:
1. Connect to PostgreSQL
2. Create the `users` table if it doesn't exist
3. Start listening on port 3000

### Triggering CSV Processing

**Via cURL:**
```bash
curl -X POST http://localhost:3000/api/users/upload
```

**Via Swagger UI:**
Navigate to `http://localhost:3000/api-docs`

### Response Format
```json
{
  "message": "CSV processed successfully",
  "ageDistribution": {
    "< 20": 12.56,
    "20 to 40": 25.00,
    "40 to 60": 26.33,
    "> 60": 36.10
  }
}
```

## API Documentation

### Endpoints

#### `POST /api/users/upload`
Processes the CSV file and uploads data to PostgreSQL.

**Response:**
- `200 OK` - CSV processed successfully with age distribution
- `500 Internal Server Error` - Processing failed

**Console Output:**
```
Age-Group % Distribution
< 20      12.56
20 to 40  25.00
40 to 60  26.33
> 60      36.10
```

## Code Flow

### 1. CSV Parsing (`CsvParser.ts`)
```
File Stream → Line-by-Line Reading → Parse Headers → Parse Data Rows
```

**Key Logic:**
- Reads CSV using Node.js `readline` (stream-based for memory efficiency)
- Handles quoted fields with commas: `"Doe, John"`
- Handles escaped quotes: `"He said ""Hello"""`
- Converts dot notation to nested objects: `name.firstName` → `{ name: { firstName: "..." } }`

### 2. Data Transformation (`UserService.ts`)
```
Parsed JSON → Map to Schema → Batch Insert → Calculate Distribution
```

**Schema Mapping:**
- `name` (VARCHAR): `firstName + " " + lastName`
- `age` (INT): Direct mapping
- `address` (JSONB): Entire address object
- `additional_info` (JSONB): All remaining fields (e.g., `gender`, `notes`)

### 3. Database Operations
```
Batch Processing (1000 records/batch) → Bulk INSERT → Age Distribution Query
```

**Performance:**
- Uses parameterized queries to prevent SQL injection
- Batch inserts for efficiency (handles 50k+ records in seconds)
- SQL-based aggregation for age distribution (faster than in-memory)

## Assumptions

1. **CSV Format**
   - First line is always headers
   - Fields are comma-separated
   - Quoted fields may contain commas
   - No multi-line values

2. **Data Structure**
   - Mandatory fields: `name.firstName`, `name.lastName`, `age`
   - All other fields go to `additional_info`
   - `address.*` fields are grouped into `address` JSONB

3. **Database**
   - PostgreSQL is available and accessible
   - Table `public.users` is created automatically if missing
   - Connection supports SSL (for cloud databases like NeonDB)

4. **File Location**
   - CSV file is on the server filesystem (not uploaded via HTTP)
   - Path is configurable via `CSV_FILE_PATH` environment variable

5. **Age Distribution**
   - Calculated from ALL users in the database (not just current upload)
   - Age groups: `< 20`, `20 to 40`, `40 to 60`, `> 60`
   - Percentages are rounded to 2 decimal places

## Testing

### Run Unit Tests
```bash
npm test
```

**Test Coverage:**
- Simple CSV parsing
- Quoted fields with commas
- Escaped quotes
- Nested object creation

### Manual Testing
1. Generate test data:
   ```bash
   npx ts-node scripts/generate-csv.ts
   ```

2. Start server and trigger upload:
   ```bash
   npm start
   curl -X POST http://localhost:3000/api/users/upload
   ```

## Database Schema

```sql
CREATE TABLE public.users (
    id serial4 NOT NULL,
    "name" varchar NOT NULL,
    age int4 NOT NULL,
    address jsonb NULL,
    additional_info jsonb NULL,
    CONSTRAINT users_pkey PRIMARY KEY (id)
);
```

## Performance Considerations

- **Streaming**: Uses Node.js streams to handle large files without loading entire file into memory
- **Batch Processing**: Inserts 1000 records at a time to optimize database performance
- **SQL Aggregation**: Age distribution calculated via SQL for efficiency
- **Connection Pooling**: Uses `pg.Pool` for database connection management

## License

MIT
