# SAP Message Processing Logs Platform

Enterprise-style SAP Integration Suite monitoring platform with:

- React + Vite frontend
- Express + Socket.IO backend
- MongoDB Atlas persistence
- SAP Message Processing Logs polling and detail enrichment
- Multi-tenant-ready configuration for up to 4 tenants

## Project Structure

```text
sap-main/
  backend/
    src/
      config/
      controllers/
      lib/
      middleware/
      models/
      routes/
      services/
    .env
    .env.example
    package.json
  frontend/
    public/
    src/
      components/
      hooks/
      lib/
      pages/
      state/
    index.html
    vite.config.js
    package.json
  .gitignore
  README.md
```

## Environment

Configure backend credentials in [backend/.env.example](C:/Users/prana/Desktop/project-2/sap-main/backend/.env.example) and copy them into `backend/.env`.

Required now:

- `MONGO_URI`
- `TENANT1_SAP_CLIENT_ID`
- `TENANT1_SAP_CLIENT_SECRET`
- `TENANT1_SAP_TOKEN_URL`
- `TENANT1_SAP_API_URL`

Optional for future tenants:

- `TENANT2_*`
- `TENANT3_*`
- `TENANT4_*`

## Install

Frontend:

```bash
cd frontend
npm install
```

Backend:

```bash
cd backend
npm install
```

## Run

Backend:

```bash
cd backend
npm run dev
```

Frontend:

```bash
cd frontend
npm run dev
```

Frontend runs on `http://localhost:5173` and proxies both `/api` and `/socket.io` to `http://localhost:5000`.

## Runtime Notes

- Backend starts immediately, then polls SAP every 15 seconds in the background.
- New or updated message logs are upserted into MongoDB and broadcast to the frontend over Socket.IO.
- Detail APIs for adapter attributes, attachments, custom headers, and error information are normalized and cached on first drilldown or automatic enrichment.

## Primary Endpoints

- `GET /api/tenants`
- `GET /api/logs?tenantId=tenant1`
- `GET /api/logs/:messageGuid?tenantId=tenant1`
- `GET /api/persistence?tenantId=tenant1`
- `POST /api/sync`
