# Garage Management API

Express and MongoDB API for customers, vehicles, service requests, authentication, and dashboard metrics.

## Run

```bash
cd garage-backend
npm install
npm run dev
```

API: `http://localhost:5000`  
Docs: `http://localhost:5000/api-docs`

If MongoDB is not running locally, the server falls back to an in-memory database and seeds sample users.

```bash
npm test
npm run seed
```

Sample login: `admin@garage.com` / `Admin@123`
