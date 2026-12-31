# Flight Ticket Booking System

A web app to manage flights, book seats, and cancel bookings. A flight can never be overbooked.

**Author:** Vansh Pratap Singh

## Features

- List flights, and add them through the API
- Search by city, date, or flight code
- Filter by price, departure time, and seats left. Sort by cheapest, fastest, or earliest
- See the lowest fare for each date
- Pick a seat on a map of the plane, then review and confirm the booking
- Get a ticket, and cancel it to free that exact seat
- Reject any booking on a full flight, and any second booking of the same seat
- Never book twice when the connection drops: the app asks again for 30 seconds, then shows a **Try again** button
- Keep your tickets in the browser, in sync between tabs, and remove one with a reason if its booking is gone
- Go back one step at a time with the browser's Back button, without losing the seat or name
- See seat counts and seat maps update on their own, within 5 seconds of a change elsewhere
- Use the API from Python with a generated SDK

All flights are sample data, and no payment is taken.

## Screenshots

**Flight list**

![Flight list with search, dates, filters, and fares](docs/screenshots/flight-list.png)

**Seat map**

![Seat map with a selected seat and the booking summary](docs/screenshots/seat-map.png)

**Ticket**

![Ticket after a booking](docs/screenshots/ticket.png)

**Flight list on a phone**

<img src="docs/screenshots/flight-list-mobile.png" alt="Flight list on a phone" width="300">

## Tech stack

| Part | Tools |
|---|---|
| Backend | Python, FastAPI, SQLAlchemy |
| Database | SQLite, Alembic |
| Frontend | ReactJS, Axios, Vite |
| SDK | OpenAPI Generator CLI |
| Tests | pytest |

## Before you start

Install these on Windows:

- [Python](https://www.python.org/downloads/) 3.11 or later. Check **Add Python to PATH** in the installer.
- [Node.js](https://nodejs.org/) 22.12 or later
- [Java](https://adoptium.net/) 11 or later. You only need it to generate the SDK again.

Docker is not used.

## Set up and start

There are two ways. Both run the same app.

### Way 1: the scripts

**1. Set up (one time).** Double-click `setupdev.bat`, or run it in Command Prompt:

```bat
setupdev.bat
```

It creates the `.env` files, installs all packages, creates the database, and loads sample data. This takes a few minutes. Wait for "Setup complete."

**2. Start the app.**

```bat
runapplication.bat
```

It opens the backend in its own window and runs the frontend in the current one.

### Way 2: by hand

**1. Set up (one time).** In the project folder:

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

**2. Start the backend.** In the project folder:

```bat
env\Scripts\activate
python -m uvicorn main:app --reload --port 8000
```

`--reload` restarts the API after each code change. This command uses its own `--port`, not `API_PORT`.

**3. Start the frontend.** In a second window:

```bat
cd frontend
npm run dev
```

### Open the app

| Page | Address |
|---|---|
| App | http://localhost:3000 |
| API docs (Swagger UI) | http://localhost:8000/docs |
| OpenAPI file | http://localhost:8000/openapi.json |

To stop the app, press `Ctrl+C` in both windows.

## Settings

The settings are in two `.env` files. Git ignores them, and only the `.env.example` files are shared. Without a `.env` file, the default values apply. Restart the app after a change.

| File | Setting | Default | What it does |
|---|---|---|---|
| `.env` | `DATABASE_URL` | `sqlite:///flights.db` | The database for the API, Alembic, and the sample data. A relative path starts from the project folder |
| `.env` | `API_HOST` | `localhost` | The address that `python main.py` listens on |
| `.env` | `API_PORT` | `8000` | The port that `python main.py` and `sdk_demo.py` use |
| `.env` | `FRONTEND_URL` | `http://localhost:3000` | The only site that may call the API from a browser (CORS) |
| `frontend/.env` | `VITE_API_URL` | `http://localhost:8000` | Where the frontend finds the API |

To use another API port, change both `API_PORT` and `VITE_API_URL`.

## How to use the app

1. Choose **From**, **To**, and a date, or type a flight code. The results change as you type.
2. Narrow the list with the filters, and sort it with the tabs.
3. Click **Select seats** and choose a seat. **Any window** and **Any aisle** pick one for you.
4. Click **Continue**, enter the passenger name, review the booking, and click **Confirm booking**. You get a ticket with a booking ID.
5. Open **My bookings** at the top to see your tickets. Click **Cancel**, then **Yes, cancel**, to free the seat. You can also cancel by booking ID there.

To see live updates, open the app in two tabs and book a seat in one. The page asks the API for new data about every 5 seconds.

To see the overbooking rule, send a booking to the full sample flight, `6E202` (ID 2), in Swagger UI. The API answers 409. In the app, its seat map has no free seat.

## API

| Method and path | What it does | Success | Errors |
|---|---|---|---|
| `POST /flights/` | Add a flight | 201 | 422 |
| `GET /flights/` | List flights. Add `?code=AI` to search | 200 | 422 |
| `POST /flights/{id}/book` | Book a seat | 201 | 404, 409, 422 |
| `DELETE /bookings/{id}` | Cancel a booking | 204 | 404, 422 |
| `GET /bookings/{id}` | Show one booking. Added to the challenge's four | 200 | 404, 422 |

Example body to add a flight:

```json
{ "code": "AI101", "total_seats": 100 }
```

An optional `details` object adds the route, times, and fare. Swagger UI shows its fields.

Example body to book a seat:

```json
{ "passenger_name": "Asha Rao" }
```

Two more fields are optional:

- `seat_number`, such as `"12A"`. Without it, you get the first free seat.
- `request_id`, any text up to 64 characters. The same `request_id` with the same details returns the first booking again and takes no second seat. With other details, or after a cancel, it returns 409.

### Errors

Every error has the same format:

```json
{ "detail": "Flight is fully booked" }
```

| Code | Meaning |
|---|---|
| 404 | The flight or booking doesn't exist |
| 409 | The flight is full, the seat is taken, or the `request_id` belongs to another or a canceled booking |
| 422 | The input is not valid |
| 500 | The database failed |
| 503 | The database is busy. Try again |

## How overbooking is prevented

The app checks for a free seat and takes it in one SQL statement:

```sql
UPDATE flights
SET available_seats = available_seats - 1
WHERE id = ? AND available_seats > 0
```

If no row changes, the booking is rejected. Two people can't take the last seat, even at the same moment. On a flight with 100 seats, the 101st booking gets a 409 error.

Seats work the same way. The database allows each seat number only once per flight.

## Database tables

`flights` and `bookings` are exactly as the challenge defines them. Everything else is in extra tables:

| Table | What it holds | Why it was added |
|---|---|---|
| `flight_details` | Cities, times, and fare | The search needs them, and `flights` has no columns for them |
| `booking_seats` | The seat of each booking | Its unique rule stops two people from getting the same seat |
| `booking_requests` | Every booking ID ever given out, and its `request_id` | An ID is never used twice, and a repeated request never books twice |

## Run the tests

```bat
env\Scripts\activate
python -m pytest
```

The tests use a temporary database. They never open the real database, whatever `.env` says.

## Python SDK

The SDK is in `flight_sdk/`. Setup installs it for you.

Start the backend, then run the demo:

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

## Project structure

```
flight-booking/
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
├── seed_data.sql         Sample data
├── flights.db            SQLite database
├── tests/                Backend tests
├── frontend/             React app, with its own .env.example
├── docs/screenshots/     Images for this README
├── flight_sdk/           Generated Python SDK
├── openapitools.json     Version of the SDK generator
├── sdk_demo.py           SDK example
├── setupdev.bat          Installs everything
└── runapplication.bat    Starts everything
```

## Changes from the challenge samples

A few samples in the challenge don't work as written. Each one has a small fix.

| Sample | Problem | Fix |
|---|---|---|
| `runapplication.bat` | `python main.py` never exits, so the frontend never starts | The backend opens in its own window |
| `npm install` and `npm start` in `.bat` files | The script stops after npm runs | Added `call` before `npm` |
| `setupdev.bat` | It doesn't load `seed_data.sql` | Added a seed step |
| `setupdev.bat` | The app has settings in `.env` files | It copies each `.env.example` to `.env`, but never replaces a `.env` |
| `pip` and `alembic` in `setupdev.bat` | Windows can block `pip.exe` and `alembic.exe`, because they are unsigned | Run them as `python -m pip` and `python -m alembic` |
| Both `.bat` files | They carry on after an error | They stop and show a message |
| SDK command | The package gets the name `openapi_client` | Added `--package-name flight_sdk` |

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
