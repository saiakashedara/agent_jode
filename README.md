# GitHub Profile Analyzer API

Backend service built with Node.js, Express.js, MySQL, and the GitHub public API. It analyzes a GitHub user's public profile, stores useful insights in MySQL, and exposes APIs to list or fetch stored analyses.

## Features

- Fetch public GitHub profile data by username.
- Analyze profile metrics such as public repos, followers, following, public gists, total stars, total forks, open issues, top languages, original repositories, forked repositories, most starred repository, and recently updated repository.
- Store or update analysis results in MySQL.
- Fetch all stored analyzed profiles.
- Fetch one stored profile by username.
- Optional GitHub token support for higher API rate limits.

## Tech Stack

- Node.js
- Express.js
- MySQL
- GitHub REST API

## Project Structure

```text
.
├── database/
│   └── schema.sql
├── postman/
│   └── github-profile-analyzer.postman_collection.json
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── app.js
│   └── server.js
├── .env.example
├── package.json
└── README.md
```

## Setup Instructions

1. Install dependencies:

```bash
npm install
```

2. Create the MySQL database and table:

```bash
mysql -u root -p < database/schema.sql
```

3. Create an environment file:

```bash
cp .env.example .env
```

4. Update `.env` with your MySQL credentials:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=github_profile_analyzer
GITHUB_TOKEN=
```

5. Start the server:

```bash
npm run dev
```

For production:

```bash
npm start
```

## API Endpoints

Base URL for local development:

```text
http://localhost:5000
```

### Health Check

```http
GET /health
```

### Analyze and Store a GitHub Profile

```http
POST /api/profiles/analyze/:username
```

Example:

```http
POST /api/profiles/analyze/octocat
```

### Fetch All Stored Profiles

```http
GET /api/profiles
```

### Fetch One Stored Profile

```http
GET /api/profiles/:username
```

Example:

```http
GET /api/profiles/octocat
```

## Example Response

```json
{
  "success": true,
  "message": "GitHub profile analyzed and stored successfully",
  "data": {
    "username": "octocat",
    "publicRepos": 8,
    "followers": 20000,
    "following": 9,
    "totalStars": 12000,
    "totalForks": 4000,
    "topLanguages": [
      {
        "language": "JavaScript",
        "count": 3
      }
    ]
  }
}
```

## Database Schema

The database export is available at:

```text
database/schema.sql
```

## Postman Collection

Import this file into Postman:

```text
postman/github-profile-analyzer.postman_collection.json
```

Set the collection variable `base_url` to your deployed API URL or `http://localhost:5000`.

## Submission Links

- GitHub repository link: add your repository URL here after pushing the project.
- Live deployed API URL: add your deployed API URL here after deployment.
