# Flight Ticket Booking System

A web app to search flights, pick a seat, book it, and cancel it. A flight can never be overbooked.

**Author:** Vansh Pratap Singh

![Flight list with search, dates, filters, and fares](docs/screenshots/flight-list.png)

**Contents:**
[The challenge](#the-challenge) ·
[Quick start](#quick-start) ·
[Features](#features-and-screenshots) ·
[Architecture](#architecture) ·
[API design](#api-design) ·
[Database design](#database-design) ·
[Differences](#differences-from-the-challenge-and-why) ·
[Python SDK](#python-sdk) ·
[Tests](#tests) ·
[Project structure](#project-structure) ·
[Known limits](#known-limits) ·
[Troubleshooting](#troubleshooting)

## The challenge

The task was to build a small flight booking system with a FastAPI backend, a SQLite database, and a React frontend. Users must be able to add, search, book, and cancel, and a flight must never sell more seats than it has. It also needs a generated Python SDK and two Windows scripts that set up and start everything.

| Requirement | How it is done | Where to find it |
|---|---|---|
| `POST /flights/` | Adds a flight | [app/routers/flights.py](app/routers/flights.py) |
| `GET /flights/` | Lists flights, with an optional code search | [app/routers/flights.py](app/routers/flights.py) |
| `POST /flights/{id}/book` | Books one seat | [app/routers/flights.py](app/routers/flights.py) |
| `DELETE /bookings/{id}` | Cancels a booking and frees its seat | [app/routers/bookings.py](app/routers/bookings.py) |
| Swagger UI | FastAPI serves it at `/docs` | [main.py](main.py) |
| Error handling | Every error is JSON in one format, with a fitting status code | [app/errors.py](app/errors.py) |
| Dependency injection | `get_db` gives each request its own database session | [app/database.py](app/database.py) |
| Unit tests | pytest, with a temporary database | [tests/](tests/) |
| Overbooking rule | 100 bookings pass on a flight with 100 seats, and the 101st gets a 409 error | [app/services/bookings.py](app/services/bookings.py), [tests/test_overbooking.py](tests/test_overbooking.py) |
| SQLite tables | `flights` and `bookings`, as the challenge defines them | [flights.db](flights.db), [app/models.py](app/models.py) |
| Alembic | Three migrations create all tables | [alembic/versions/](alembic/versions/) |
| `seed_data.sql` | 12 sample flights and 41 bookings | [seed_data.sql](seed_data.sql) |
| React with Axios | Search, book, and cancel in the browser | [frontend/src/](frontend/src/), [api.js](frontend/src/api.js) |
| Python SDK | Generated with OpenAPI Generator CLI | [flight_sdk/](flight_sdk/), [sdk_demo.py](sdk_demo.py) |
| `setupdev.bat` | Installs packages, creates the database, and loads the sample data | [setupdev.bat](setupdev.bat) |
| `runapplication.bat` | Starts the backend and the frontend | [runapplication.bat](runapplication.bat) |
| No Docker | Everything runs directly on Windows | [setupdev.bat](setupdev.bat) |
| Bonus: live updates | The page asks the API for new data about every 5 seconds | [useFlights.js](frontend/src/hooks/useFlights.js) |
| Bonus: charts | A bar of seats left for each flight, and a seat map | [SeatBar.jsx](frontend/src/components/SeatBar.jsx), [SeatMap.jsx](frontend/src/components/SeatMap.jsx) |

## Quick start

**1. Install these on Windows:**

- [Python](https://www.python.org/downloads/) 3.11 or later. Check **Add Python to PATH** in the installer.
- [Node.js](https://nodejs.org/) 22.12 or later
- [Java](https://adoptium.net/) 11 or later, only if you want to generate the SDK again

**2. Set up, one time.** In the project folder, run:

```bat
setupdev.bat
```

Wait for "Setup complete."

**3. Start the app:**

```bat
runapplication.bat
```

The backend opens in its own window. The frontend runs in the current one.

**4. Open these addresses:**

| Page | Address |
|---|---|
| App | http://localhost:3000 |
| API docs (Swagger UI) | http://localhost:8000/docs |
| OpenAPI file | http://localhost:8000/openapi.json |

To stop the app, press `Ctrl+C` in both windows.

### Set up and start by hand

These commands do the same as the two scripts.

Set up, one time, in the project folder:

```bat
copy .env.example .env
copy frontend\.env.example frontend\.env
python -m venv env
env\Scripts\activate
python -m pip install -r requirements.txt
python -m alembic upgrade head
python -m app.seed
cd frontend
npm install
```

Start the backend, in a window opened in the project folder:

```bat
env\Scripts\activate
python -m uvicorn main:app --reload --port 8000
```

`--reload` restarts the API after each code change. This command uses its own `--port`, not `API_PORT`.

Start the frontend, in a second window opened in the project folder:

```bat
cd frontend
npm run dev
```

### Settings

The settings are in two `.env` files. Git ignores them, and only the `.env.example` files are shared. Without a `.env` file, the default values apply. Restart the app after a change.

| File | Setting | Default | What it does |
|---|---|---|---|
| `.env` | `DATABASE_URL` | `sqlite:///flights.db` | The database for the API, Alembic, and the sample data. A relative path starts from the project folder |
| `.env` | `API_HOST` | `localhost` | The address that `python main.py` listens on |
| `.env` | `API_PORT` | `8000` | The port that `python main.py` and `sdk_demo.py` use |
| `.env` | `FRONTEND_URL` | `http://localhost:3000` | The only site that may call the API from a browser (CORS) |
| `frontend/.env` | `VITE_API_URL` | `http://localhost:8000` | Where the frontend finds the API |

To use another API port, change both `API_PORT` and `VITE_API_URL`.

## Features and screenshots

All flights are sample data, and no payment is taken.

**Search and compare.** Search by city, date, or flight code. Filter by price, departure time, and seats left. Sort by **Cheapest**, **Fastest**, or **Earliest**.

**Pick a seat.** Choose a seat on the map, or use **Any window** or **Any aisle**. Enter the passenger name, review, and click **Confirm booking**. On a full flight, the button says **Fully booked**.

![Seat map with a selected seat and the booking summary](docs/screenshots/seat-map.png)

**Get a ticket.** It shows the seat and the booking ID. **My bookings** keeps your tickets in this browser. To cancel one, click **Cancel**, then **Yes, cancel**. You can also cancel by booking ID.

![Ticket after a booking](docs/screenshots/ticket.png)

**Live updates.** Seat counts and seat maps change within about 5 seconds of a booking elsewhere.

**Safe retries.** If the connection drops during a booking, the app asks again for about 30 seconds, then shows **Try again**. It never books twice.

**Works on phones.**

<img src="docs/screenshots/flight-list-mobile.png" alt="Flight list on a phone" width="300">

## Architecture

```mermaid
flowchart TB
  subgraph clients["Clients"]
    UI["React app<br/>Axios, port 3000"]
    SDK["Python SDK<br/>flight_sdk"]
    DOCS["Swagger UI<br/>/docs"]
  end
  subgraph api["FastAPI backend, port 8000"]
    R["Routers<br/>app/routers"]
    V["Validation<br/>app/schemas.py"]
    S["Services: business rules<br/>app/services"]
    M["SQLAlchemy models<br/>app/models.py"]
    G["get_db<br/>dependency injection"]
    E["Error handlers<br/>app/errors.py"]
  end
  DB[("SQLite<br/>flights.db")]
  AL["Alembic migrations<br/>and seed_data.sql"]
  UI -->|"HTTP and JSON"| R
  SDK --> R
  DOCS --> R
  R --> V
  V --> S
  G -.->|"database session"| S
  S --> M
  M --> DB
  AL --> DB
  S -.->|"rule broken"| E
  V -.->|"bad input"| E
```

| Layer | What it does |
|---|---|
| Clients | The React app, the Python SDK, and Swagger UI all use the same HTTP API. |
| Routers | Match each address to a function, and hold no business rules. |
| Validation | Pydantic checks the input before any service runs. |
| Services | Hold the business rules, such as "no seat left means no booking". |
| Models | Describe the tables to SQLAlchemy. |
| `get_db` | Opens one database session per request. The router passes it to the service, and the tests replace it. |
| Error handlers | Turn every error into the same JSON format. |
| SQLite | Stores all data in one file. |
| Alembic and `seed_data.sql` | Create the tables, then fill them with sample data. |

## API design

| Method and path | What it does | Success | Errors | From |
|---|---|---|---|---|
| `POST /flights/` | Add a flight | 201 | 422 | Challenge |
| `GET /flights/` | List flights. Add `?code=AI` to search | 200 | 422 | Challenge |
| `POST /flights/{id}/book` | Book a seat | 201 | 404, 409, 422 | Challenge |
| `DELETE /bookings/{id}` | Cancel a booking | 204 | 404, 422 | Challenge |
| `GET /bookings/{id}` | Show one booking | 200 | 404, 422 | Extra |

Every endpoint can also return 500 or 503.

### Request examples

Add a flight:

```json
{ "code": "AI101", "total_seats": 100 }
```

An optional `details` object adds the route, times, and fare in rupees:

```json
{
  "code": "AI101",
  "total_seats": 100,
  "details": {
    "origin": "Delhi",
    "destination": "Mumbai",
    "departure_at": "2027-02-01T06:10:00",
    "arrival_at": "2027-02-01T08:25:00",
    "fare": 5499
  }
}
```

Book a seat:

```json
{ "passenger_name": "Asha Rao" }
```

Two more fields are optional:

```json
{ "passenger_name": "Asha Rao", "seat_number": "12A", "request_id": "my-request-1" }
```

- `seat_number`: without it, you get the first free seat.
- `request_id`: any text up to 64 characters. Sending the same one with the same details returns the first booking and takes no second seat.

### Errors

Every error has the same format:

```json
{ "detail": "Flight is fully booked" }
```

| Code | Meaning |
|---|---|
| 200 | The request worked |
| 201 | The flight or booking was created |
| 204 | The booking was canceled |
| 404 | The flight or booking doesn't exist |
| 409 | The flight is full, the seat is taken, or the `request_id` belongs to another or a canceled booking |
| 422 | The input is not valid |
| 500 | The database or the server failed |
| 503 | The database is busy. Try again |

### How a booking works

```mermaid
sequenceDiagram
  actor User
  participant UI as React app
  participant API as FastAPI
  participant S as Booking service
  participant DB as SQLite
  User->>UI: Pick seat 12A and confirm
  UI->>API: POST /flights/1/book
  API->>API: Validate the input
  API->>S: book_seat()
  S->>DB: UPDATE flights, take 1 seat if any are left
  alt A seat is left and 12A is free
    S->>DB: Save booking and seat 12A, then commit
    API-->>UI: 201 with booking ID
    UI-->>User: Show the ticket
  else Flight is full
    API-->>UI: 409 Flight is fully booked
  else Seat 12A is taken
    S->>DB: Roll back, so no seat is lost
    API-->>UI: 409 Seat 12A is already taken
  else No such flight
    API-->>UI: 404 Flight not found
  end
```

This statement takes the seat:

```sql
UPDATE flights
SET available_seats = available_seats - 1
WHERE id = ? AND available_seats > 0
```

The check and the change are one statement, so no other request can get in between. SQLite runs one write at a time, so two people can't both take the last seat. If no row changes on an existing flight, the flight is full, and the API returns 409.

## Database design

```mermaid
erDiagram
  flights ||--o{ bookings : has
  flights ||--o| flight_details : "described by"
  flights ||--o{ booking_seats : has
  bookings ||--o| booking_seats : holds
  flights {
    INTEGER id PK
    TEXT code
    INT total_seats
    INT available_seats
  }
  bookings {
    INTEGER id PK
    INT flight_id FK
    TEXT passenger_name
  }
  flight_details {
    INTEGER flight_id PK, FK
    TEXT origin
    TEXT destination
    DATETIME departure_at
    DATETIME arrival_at
    INT fare
  }
  booking_seats {
    INTEGER booking_id PK, FK
    INT flight_id FK
    TEXT seat_number
  }
  booking_requests {
    INTEGER booking_id PK
    TEXT request_id UK
  }
```

`flights` and `bookings` are exactly as the challenge defines them. Everything else is in extra tables:

| Extra table | What it holds | Why it was added |
|---|---|---|
| `flight_details` | Cities, times, and fare | The search needs them, and `flights` has no columns for them |
| `booking_seats` | The seat of each booking | Its unique rule on flight and seat stops two bookings from getting the same seat |
| `booking_requests` | Every booking ID given out, and its `request_id` | It makes retries safe, and it never gives out an ID twice |

`booking_requests` has no link to `bookings` on purpose. Its rows stay after a cancel, so a booking ID is never used twice.

Alembic also keeps its own small table, `alembic_version`.

## Differences from the challenge, and why

All requirements are met. These changes were made on purpose.

| Challenge sample | Problem | What I did |
|---|---|---|
| `runapplication.bat` | `python main.py` never exits, so the frontend never starts | The backend opens in its own window |
| `npm install` and `npm start` in the `.bat` files | The script stops after npm runs | Added `call` before `npm` |
| `setupdev.bat` | It doesn't load `seed_data.sql` | Added a seed step |
| SDK command | The package gets the name `openapi_client`, so the challenge's import lines fail | Added `--package-name flight_sdk` |
| `pip` and `alembic` in `setupdev.bat` | Windows can block `pip.exe` and `alembic.exe`, because they are unsigned | Run them as `python -m pip` and `python -m alembic` |
| Both `.bat` files | They carry on after an error | They stop and show a message |
| `setupdev.bat` | The app has settings in `.env` files | It copies each `.env.example` to `.env`, but never replaces a `.env` |

**Extras, and the feature each one supports:**

- `flight_details`: search by city and date, filters, and fares
- `booking_seats`: the seat map chart
- `booking_requests`: safe retries
- `GET /bookings/{id}`: **My bookings** checks that each saved ticket is still valid

The four original endpoints still work with only their original fields.

## Python SDK

The SDK is in [flight_sdk/](flight_sdk/). Setup installs it for you.

Start the backend, then run the demo in the project folder:

```bat
env\Scripts\activate
python sdk_demo.py
```

Use it in your own code:

```python
from flight_sdk.api.flights_api import FlightsApi
from flight_sdk import ApiClient

client = ApiClient()
api = FlightsApi(client)

print(api.list_flights())
```

To generate it again, start the backend and run:

```bat
npm install -g @openapitools/openapi-generator-cli
openapi-generator-cli generate -i http://localhost:8000/openapi.json -g python -o flight_sdk --package-name flight_sdk
```

## Tests

Run this in the project folder:

```bat
env\Scripts\activate
python -m pytest
```

The tests cover:

- **Endpoints:** good input, bad input, and every error code
- **Overbooking:** the 101st booking, and 20 requests at once for the last seat
- **Seats:** the layout, taken seats, and two requests at once for one seat
- **Cancel:** it frees the exact seat, and only once
- **Safe retries:** the same `request_id` never books twice
- **Database:** migrations up and down, and the sample data
- **Settings:** `.env` values and defaults

They use a temporary database. They never open the real one, whatever `.env` says.

## Project structure

```
├── main.py               Creates and runs the API
├── .env.example          Backend settings to copy to .env
├── app/
│   ├── config.py         Reads the settings
│   ├── database.py       Database connection
│   ├── models.py         Tables
│   ├── schemas.py        Request and response shapes
│   ├── errors.py         Error handling
│   ├── seats.py          Seat layout
│   ├── airports.py       Airport codes
│   ├── seed.py           Loads the sample data
│   ├── routers/          API endpoints
│   └── services/         Business rules
├── alembic/              Database migrations
├── alembic.ini           Alembic settings
├── seed_data.sql         Sample data
├── flights.db            SQLite database
├── tests/                Backend tests
├── pytest.ini            Test settings
├── requirements.txt      Python packages
├── frontend/             React app, with its own .env.example
├── docs/screenshots/     Images for this README
├── flight_sdk/           Generated Python SDK
├── openapitools.json     Version of the SDK generator
├── sdk_demo.py           SDK example
├── setupdev.bat          Installs everything
└── runapplication.bat    Starts everything
```

## Known limits

- The API can show one booking by its ID, but it can't list bookings. The browser saves your tickets, so another browser won't show them.
- Flight codes don't have to be unique.
- There are no logins. Anyone who can open the app can cancel any booking by its ID.
- If you close or refresh the page before a booking is confirmed, the seat may be booked without a ticket. The browser asks first.
- If the server doesn't answer, you can't change the seat until **Try again** gets an answer, because the first seat may already be booked.
- Booking works on `localhost` or over HTTPS. Browsers block the function that makes the `request_id` on other `http://` addresses.
- Swagger UI loads its page files from the internet. The app itself doesn't.

## Troubleshooting

| Problem | What to do |
|---|---|
| `python` is not recognized | Install Python again and check **Add Python to PATH** |
| `npm` is not recognized | Install Node.js, then open a new window |
| "An Application Control policy has blocked this file" | Put `python -m` in front of the command, such as `python -m pip` |
| Port 3000 is in use | Close the other program that uses it |
| Port 8000 is in use | Close the other program, or change `API_PORT` and `VITE_API_URL`. See [Settings](#settings) |
| The app says it can't reach the server | Check that the backend window is still open, and that `VITE_API_URL` has the right port |
| "We couldn't confirm your booking" | Start the backend again, then click **Try again**. It never books twice |
| You want fresh sample data | Stop the app, delete `flights.db`, and run `setupdev.bat` again |
