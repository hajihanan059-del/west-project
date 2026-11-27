# Safisha — Waste Collection and Payment Management System

Safisha is a web application for Garissa. Residents request waste pickup, pay with M-Pesa or cash, and track the job. Collectors update progress. Administrators assign work, set prices, and review revenue.

## What you need

- Node.js 18 or newer
- A MongoDB Atlas cluster (or MongoDB running on your computer)

## Setup

1. In MongoDB Atlas, create a database user and allow your IP. Copy the connection string.
2. Open `backend/.env`. Replace `MONGODB_URI` with your Atlas string. Keep the database name `garissa-waste`.
3. Set `JWT_SECRET` to a long random value before you share the project.
4. Install, then start the API and the website with one command.

```powershell
cd "c:\Users\USER\OneDrive\Desktop\west project"
npm run install:all
npm run dev
```

Open http://localhost:5173

The API runs at http://localhost:5000. The website sends `/api` and `/uploads` to that server while you are developing.

## Demo accounts

Created automatically the first time the API connects to an empty database.

| Role | Email | Password |
| --- | --- | --- |
| Administrator | admin@safisha.co.ke | Admin@123 |
| Collector | worker@safisha.co.ke | Worker@123 |
| Resident | amina@safisha.co.ke | Resident@123 |

Residents can also register from the website. Collector accounts are created by an administrator.

## M-Pesa

Leave the Daraja keys empty to practice with a simulated prompt. Any 4-digit PIN records a paid demo receipt. The screen says clearly that it is a simulation.

For the real Safaricom sandbox:

1. Create an app on the Daraja portal.
2. Fill `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_SHORTCODE`, and `MPESA_PASSKEY` in `backend/.env`.
3. The sandbox shortcode is usually `174379`.
4. Set `MPESA_CALLBACK_URL` to a public HTTPS address that reaches `/api/payments/mpesa/callback`. A tunnel such as ngrok works while you are on your own computer.
5. Restart the API. Residents then receive a real STK push. The request stays on **Payment pending** until Safaricom calls back, then it becomes **Paid** or **Failed**.

Cash stays on **Payment pending** until the collector or an administrator confirms it. A receipt number is created when the payment is marked paid.

## Request stages

Pending, Assigned, Worker on the way, Waste collected, Completed.

Payment status is separate: Unpaid, Payment pending, Paid, Failed.

## Production build

```powershell
npm run build
npm start
```

The API then serves the built website as well as the API.
