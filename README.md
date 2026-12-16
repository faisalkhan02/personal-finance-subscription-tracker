# Personal Finance & Subscription Tracker

A MERN application for tracking income, expenses and recurring subscriptions in Indian rupees. Each user has a private dashboard with a balance, a breakdown of spending by category and a list of upcoming renewals.

## Features

| View | What you can do |
| --- | --- |
| Overview | Check total income, expenses, available balance and estimated subscription costs. See which payments are due in the next seven days. |
| Transactions | Add, edit and delete income or expenses. Search by title, category or description and filter by transaction type. |
| Subscriptions | Track monthly and yearly plans, edit renewal dates, filter by status and mark plans as cancelled. |

Users can register, sign in and log out. React Router switches between views without reloading the application.

## How the balance works

The balance is total recorded income minus total recorded expenses. Subscription estimates are shown separately. When a payment goes through, record it once as an expense and update the next renewal date manually. Marking a subscription as cancelled only updates this tracker. It does not cancel the service with the provider.

| Example | Calculation | Result |
| --- | --- | ---: |
| Available balance | ₹5,000 salary − ₹650 travel − ₹200 food | ₹4,150 |
| Monthly subscription estimate | ₹199 + ₹299 for two active monthly plans | ₹498 |
| Yearly subscription estimate | ₹498 × 12 | ₹5,976 |

The monthly estimate includes one-twelfth of each active yearly plan. Cancelled plans are excluded. The renewal window covers today and the next six calendar days in Indian Standard Time.

The API accepts and returns rupees. MongoDB stores amounts as integer paise, so ₹199.50 appears as `19950` in MongoDB Compass.

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, React Router, Axios |
| Backend | Node.js, Express, CommonJS |
| Database | MongoDB Atlas, Mongoose |
| Authentication | bcryptjs for password hashing, JSON Web Tokens for authenticated requests |

## Project structure

| Path | Purpose |
| --- | --- |
| `client/src/App.jsx` | Routing, session checks and financial data loading |
| `client/src/components/` | Login, navigation, dashboard, forms and tables |
| `client/src/services/api.js` | Axios requests, token handling and formatting helpers |
| `server/config/db.js` | MongoDB connection |
| `server/models/` | User, Transaction and Subscription schemas |
| `server/controllers/` | Authentication, CRUD operations and dashboard calculations |
| `server/middleware/authMiddleware.js` | Token verification and user lookup |
| `server/routes/` | API endpoints |
| `server/server.js` | Express configuration and startup |

## Run locally

Use Node.js with npm and a MongoDB Atlas cluster. The commands below use PowerShell. Start from the project folder containing `client` and `server`.

### 1. Install dependencies

```powershell
npm --prefix server install
npm --prefix client install
```

### 2. Configure the backend

In MongoDB Atlas, create a database user with access to `finance_tracker`, allow your current IP address and copy the Node.js connection string for your cluster.

Generate a JWT secret in the terminal.

```powershell
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Create `server/.env` and replace the placeholders with your Atlas details and generated secret. Keep the database name before the question mark in the URI.

```dotenv
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-host>/finance_tracker?retryWrites=true&w=majority
JWT_SECRET=<generated-secret>
JWT_EXPIRES_IN=1d
```

Use a URL-encoded password in the URI if it contains reserved characters. Keep both `.env` files and `node_modules/` out of Git. Database credentials and the JWT secret belong only in `server/.env`.

### 3. Configure the frontend

Create `client/.env` with the backend API URL.

```dotenv
VITE_API_URL=http://localhost:5000/api
```

### 4. Start both servers

In the first terminal, start the backend.

```powershell
cd server
npm run dev
```

Check the terminal for `MongoDB Connected` and `Database Name: finance_tracker`. Open [the server health endpoint](http://localhost:5000/) to confirm that the API responds.

Open a second terminal at the project root and start the frontend.

```powershell
cd client
npm run dev
```

Open [http://localhost:5173](http://localhost:5173), register an account and sign in. Restart the relevant server after changing an environment file.

## API reference

Base URL — `http://localhost:5000/api`

Registration and login are public. For all other endpoints, send the token returned by login in the `Authorization` header as `Bearer <token>`. The frontend handles this through Axios and stores the token in `sessionStorage`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/auth/register` | Create an account with a name, email and password |
| POST | `/auth/login` | Sign in and receive a JWT |
| GET | `/auth/profile` | Read the signed-in user's profile |
| GET | `/dashboard` | Get totals, recent transactions, expense categories and renewals |
| POST | `/transactions` | Create a transaction |
| GET | `/transactions` | List the user's transactions |
| PUT | `/transactions/:id` | Update a transaction |
| DELETE | `/transactions/:id` | Delete a transaction |
| POST | `/subscriptions` | Create a subscription |
| GET | `/subscriptions` | List the user's subscriptions |
| PUT | `/subscriptions/:id` | Edit a plan or change its status |
| DELETE | `/subscriptions/:id` | Delete a subscription record |

For updates, replace `:id` with the record's MongoDB ID and send the full form. The backend reads the owner from the authenticated session.

### Example transaction

`POST /api/transactions`

```json
{
  "title": "Lunch",
  "amount": 200,
  "type": "expense",
  "category": "Food",
  "date": "2026-12-15",
  "description": "Lunch at college"
}
```

### Example subscription

`POST /api/subscriptions`

```json
{
  "name": "Music plan",
  "amount": 199,
  "category": "Entertainment",
  "billingCycle": "monthly",
  "startDate": "2026-12-15",
  "nextRenewalDate": "2027-01-15",
  "status": "active"
}
```

## Quick manual checks

1. With a new account, add ₹5,000 of income and ₹200 of expenses. Confirm that the balance is ₹4,800.
2. Add an active monthly subscription for ₹199 with a start date of today and a renewal date of tomorrow. Confirm that it appears in Upcoming Renewals and the balance stays at ₹4,800.
3. Edit the subscription and change its status to cancelled. Confirm that it leaves the renewal list and the monthly estimate returns to ₹0.
4. Sign out and register a second account. Confirm that the first account's records are absent.

## Author

**Faisal Khan**  
Master of Computer Applications (MCA)  
KIET Group of Institutions, Ghaziabad
