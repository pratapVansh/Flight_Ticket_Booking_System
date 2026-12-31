# Flight Ticket Booking System

A web app to manage flights, book seats, and cancel bookings. A flight can never be overbooked.

**Author:** Vansh Pratap Singh

## Features

- List flights, and add them through the API
- Search flights by code
- Filter flights by available, almost full, or full, and sort them
- Book a seat for a passenger
- Cancel a booking and free the seat
- Reject any booking on a full flight
- See seat counts update on their own, within 5 seconds of a change in another tab
- Compare flights with a bar of seats sold and seats left
- Use the API from Python with a generated SDK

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

## How to open the project

**1. Set up (one time)**

Open the project folder and double-click `setupdev.bat`. You can also run it in Command Prompt:

```bat
setupdev.bat
```

It installs all packages, creates the database, and loads sample data. This takes a few minutes. Wait for "Setup complete."

**2. Start the app**

```bat
runapplication.bat
```

It opens the backend in its own window and runs the frontend in the current one.

**3. Open these in your browser**

| Page | Address |
|---|---|
| App | http://localhost:3000 |
| API docs (Swagger UI) | http://localhost:8000/docs |
| OpenAPI file | http://localhost:8000/openapi.json |

**4. Stop the app**

Press `Ctrl+C` in both windows.

## Run it by hand

Use these steps if you don't want to use the scripts.

Backend:

```bat
python -m venv env
env\Scripts\activate
python -m pip install -r requirements.txt
python -m alembic upgrade head
python -m app.seed
python main.py
```

Frontend, in a second window:

```bat
cd frontend
npm install
npm start
```

## How to use the app

1. Search for a flight by its code.
2. Use the filter buttons and the sort menu to narrow the list. "Almost full" means 20% of the seats or fewer are left.
3. Click **Book**, enter the passenger name, and click **Confirm booking**. You get a ticket with a booking ID.
4. Open **My bookings** at the top to see your tickets.
5. Click **Cancel**, then **Yes, cancel**, to free the seat. On the same page, you can also cancel by booking ID.

To see live updates, open the app in two tabs and book a seat in one. The page asks the API for new counts about every 5 seconds.

To see the overbooking rule, try to book the sample flight that is already full.

## API

| Method and path | What it does | Success | Errors |
|---|---|---|---|
| `POST /flights/` | Add a flight | 201 | 422 |
| `GET /flights/` | List flights. Add `?code=AI` to search | 200 | 422 |
| `POST /flights/{id}/book` | Book a seat | 201 | 404, 409, 422 |
| `DELETE /bookings/{id}` | Cancel a booking | 204 | 404, 422 |

Example body to add a flight:

```json
{ "code": "AI101", "total_seats": 100 }
```

Example body to book a seat:

```json
{ "passenger_name": "Asha Rao" }
```

### Errors

Every error has the same format:

```json
{ "detail": "Flight is fully booked" }
```

| Code | Meaning |
|---|---|
| 404 | The flight or booking doesn't exist |
| 409 | The flight is full |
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

## Run the tests

```bat
env\Scripts\activate
python -m pytest
```

The tests use a temporary database. They never change `flights.db`.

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
├── app/
│   ├── database.py       Database connection
│   ├── models.py         Tables
│   ├── schemas.py        Request and response shapes
│   ├── errors.py         Error handling
│   ├── seed.py           Loads the sample data
│   ├── routers/          API endpoints
│   └── services/         Business rules
├── alembic/              Database migrations
├── seed_data.sql         Sample data
├── flights.db            SQLite database
├── tests/                Backend tests
├── frontend/             React app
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
| `pip` and `alembic` in `setupdev.bat` | Windows can block `pip.exe` and `alembic.exe`, because they are unsigned | Run them as `python -m pip` and `python -m alembic` |
| Both `.bat` files | They carry on after an error | They stop and show a message |
| SDK command | The package gets the name `openapi_client` | Added `--package-name flight_sdk` |

## Known limits

- The API has only the four endpoints in the challenge. The browser saves your booking IDs, so another browser won't list them.
- Flight codes don't have to be unique.
- SQLite can give the newest canceled booking's ID to the next booking. The table follows the challenge exactly, so this stays as is. If a booking in **My bookings** was canceled somewhere else, its **Cancel** button can then cancel the new booking.
- There are no logins. Anyone who can open the app can cancel any booking by its ID.
- Swagger UI loads its page files from the internet. The app itself doesn't.

## Troubleshooting

| Problem | What to do |
|---|---|
| `python` is not recognized | Install Python again and check **Add Python to PATH** |
| `npm` is not recognized | Install Node.js, then open a new window |
| "An Application Control policy has blocked this file" | Put `python -m` in front of the command, such as `python -m pip` |
| Port 8000 or 3000 is in use | Close the other program that uses it |
| The app says it can't reach the server | Check that the backend window is still open |
| You want fresh sample data | Stop the app, delete `flights.db`, and run `setupdev.bat` again |
