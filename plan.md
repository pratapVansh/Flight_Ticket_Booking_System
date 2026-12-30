# Flight Ticket Booking System: Build Plan

**Author:** Vansh Pratap Singh
**Challenge:** Intern Coding Challenge 12
**Time limit:** 2–3 days

## How to use this plan

- Work on one phase at a time, in order.
- Every phase ends with a **Done when** check. Don't move on until it passes.
- The app runs at the end of every phase. Nothing is left half built.
- Save your work with a git commit after each phase.
- Most files in this folder are empty. Each phase tells you which ones to fill.
- Use Command Prompt on Windows. Run commands from the project root unless the step says otherwise.

## Progress

**Day 1: backend**

- [x] Phase 1: Start the API
- [x] Phase 2: Create the database
- [x] Phase 3: Load sample data
- [x] Phase 4: Add and list flights
- [x] Phase 5: Book a seat
- [x] Phase 6: Cancel a booking
- [x] Phase 7: Finish error handling

**Day 2: SDK, frontend, scripts**

- [x] Phase 8: Generate the Python SDK
- [x] Phase 9: Frontend, show and search flights
- [x] Phase 10: Frontend, book a seat
- [x] Phase 11: Frontend, cancel a booking
- [x] Phase 12: Windows scripts

**Day 3: final checks**

- [ ] Phase 13: README and full test on a fresh copy
- [ ] Phase 14: Bonus features

---

## Rules to follow

- Use only the stack in the PDF. No Docker.
- Keep the endpoints, table columns, and file names exactly as the PDF writes them.
- If a PDF sample fails as written, make the smallest fix. Explain it in the README.

## Tech stack

| Part | Tools |
|---|---|
| Backend | Python 3.11+, FastAPI, SQLite, Alembic |
| Frontend | ReactJS, Axios |
| SDK | OpenAPI Generator CLI (Python) |
| Scripts | Windows batch files |

These small helpers are needed to run the stack above:

- **SQLAlchemy:** Alembic is built on it
- **Uvicorn:** runs FastAPI
- **pytest and httpx:** run the tests
- **Vite:** runs React, because Create React App is retired
- **Java 11+:** the SDK generator needs it

## Install these first

| Tool | Version | Check with |
|---|---|---|
| Python | 3.11 or later | `python --version` |
| Node.js | 22.12 or later | `node --version` |
| Java | 11 or later | `java -version` |
| Git | any | `git --version` |

---

## API endpoints

| Endpoint | Input | Success | Errors |
|---|---|---|---|
| `POST /flights/` | `code`, `total_seats` | 201 with flight | 422 |
| `GET /flights/` | optional `code` search | 200 with list | 422 |
| `POST /flights/{id}/book` | `passenger_name` | 201 with booking | 404, 409, 422 |
| `DELETE /bookings/{id}` | none | 204 | 404, 422 |

Any endpoint can also return 500 (database failure) or 503 (database is locked).

**Input rules**

- `code`: trimmed, not blank, 10 characters at most
- `total_seats`: whole number from 1 to 1,000
- `passenger_name`: trimmed, not blank, 100 characters at most

The PDF doesn't set these limits. They are sensible defaults.

**Error format**

Every error uses the same shape:

```json
{ "detail": "Flight is fully booked" }
```

## Database tables

These match the PDF exactly.

| Table | Columns |
|---|---|
| `flights` | `id`, `code`, `total_seats`, `available_seats` |
| `bookings` | `id`, `flight_id` (links to `flights.id`), `passenger_name` |

## Request flow

```mermaid
flowchart TD
  A["React app with Axios"] --> D["FastAPI router"]
  B["Python SDK"] --> D
  C["Swagger UI"] --> D
  D --> E{"Input valid?"}
  E -- "No" --> F["422 error"]
  E -- "Yes" --> G["Service: business rules"]
  H["get_db dependency"] -- "gives a session" --> G
  G --> I{"Rule passes?"}
  I -- "No" --> J["404 or 409 error"]
  I -- "Yes" --> K[("SQLite")]
  K --> L["200, 201 or 204 response"]
```

## Booking flow

```mermaid
sequenceDiagram
  participant U as React app
  participant A as FastAPI router
  participant S as Booking service
  participant D as SQLite
  U->>A: POST /flights/1/book with passenger_name
  A->>A: Validate id and name
  A->>S: book_seat(db, 1, name)
  S->>D: Take 1 seat only if available_seats > 0
  alt Seat taken
    S->>D: Insert booking, then commit
    S-->>A: Booking
    A-->>U: 201 with booking id
  else Flight is full
    S-->>A: FlightFullError
    A-->>U: 409 Flight is fully booked
  else No such flight
    S-->>A: NotFoundError
    A-->>U: 404 Flight not found
  end
  U->>A: GET /flights/ to refresh seats
```

## Cancel flow

```mermaid
sequenceDiagram
  participant U as React app
  participant A as FastAPI router
  participant S as Booking service
  participant D as SQLite
  U->>A: DELETE /bookings/7
  A->>S: cancel_booking(db, 7)
  S->>D: Find and delete booking 7
  alt One row deleted
    S->>D: Give 1 seat back, then commit
    A-->>U: 204 No Content
  else Nothing deleted
    A-->>U: 404 Booking not found
  end
```

## Project structure

```
flight-booking/
├── main.py                     Creates the API and runs it on port 8000
├── requirements.txt            Python packages
├── pytest.ini                  Test settings
├── alembic.ini                 Migration settings
├── seed_data.sql               Sample flights and bookings
├── sdk_demo.py                 Shows the SDK working
├── setupdev.bat                Installs everything
├── runapplication.bat          Starts everything
├── README.md
├── plan.md
├── .gitignore
├── .gitattributes
│
├── alembic/
│   ├── env.py
│   ├── script.py.mako
│   └── versions/
│       └── 0001_create_flights_and_bookings.py
│
├── app/
│   ├── database.py             Engine, session, get_db
│   ├── models.py               The two tables
│   ├── schemas.py              Request and response shapes
│   ├── errors.py               Custom errors and handlers
│   ├── seed.py                 Loads seed_data.sql
│   ├── routers/                Receive requests, send responses
│   │   ├── flights.py
│   │   └── bookings.py
│   └── services/               Business rules and database work
│       ├── flights.py
│       └── bookings.py
│
├── tests/
│   ├── conftest.py             Temporary database and test client
│   ├── test_migration.py
│   ├── test_seed.py
│   ├── test_flights.py
│   ├── test_bookings.py
│   ├── test_overbooking.py     100 pass, 101st is rejected
│   └── test_errors.py
│
├── frontend/
│   ├── package.json
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── api.js              The only file that uses Axios
│       ├── styles.css
│       ├── fonts/              Archivo, stored locally
│       ├── components/
│       │   ├── SearchBar.jsx
│       │   ├── Cabin.jsx           Draws a plane with its seats
│       │   ├── FlightList.jsx
│       │   ├── BookingForm.jsx
│       │   ├── MyBookings.jsx
│       │   ├── CancelById.jsx
│       │   └── SeatBar.jsx
│       └── hooks/
│           ├── useFlights.js
│           └── useSavedBookings.js
│
└── flight_sdk/                 Generated in Phase 8
```

Tools create these later, so they aren't in the folder yet:

- `flights.db` (Phase 2)
- `frontend/package-lock.json` (Phase 9)
- everything inside `flight_sdk/` (Phase 8)

---

# Phases

## Phase 1: Start the API

**Goal:** A running FastAPI app with Swagger UI.

**Files:** `requirements.txt`, `main.py`, `.gitignore`, `.gitattributes`

**Steps**

1. Run `git init`.
2. In `.gitignore`, list `env/`, `node_modules/`, `__pycache__/`, `.pytest_cache/`, and `frontend/dist/`. Don't list `flights.db`. The PDF asks for the database.
3. In `.gitattributes`, set `.bat` files to Windows line endings (`eol=crlf`).
4. Create the environment:
   ```bat
   python -m venv env
   env\Scripts\activate
   pip install fastapi uvicorn sqlalchemy alembic pytest httpx
   ```
5. Write those six packages in `requirements.txt` with the versions that `pip list` shows.
6. In `main.py`, create the FastAPI app with a title, a version, and `servers` set to `http://localhost:8000`. The SDK uses that address later.
7. Make `python main.py` start Uvicorn on port 8000.

**Done when**

- [x] `python main.py` starts with no errors
- [x] `http://localhost:8000/docs` opens

**Commit:** `Start FastAPI app`

---

## Phase 2: Create the database

**Goal:** Alembic creates both tables.

**Files:** `app/database.py`, `app/models.py`, `alembic.ini`, everything in `alembic/`, `pytest.ini`, `tests/test_migration.py`

**Steps**

1. In `app/database.py`, add the engine, the session factory, and `get_db`. Build the path to `flights.db` from the project root.
2. Turn on foreign keys for every connection. SQLite leaves them off by default.
3. In `app/models.py`, add `Flight` and `Booking`. Match the PDF columns exactly.
4. **Delete the empty `alembic` folder and the empty `alembic.ini`.** Alembic won't set up over them. Then run:
   ```bat
   alembic init alembic
   ```
5. In `alembic/env.py`, import the database URL and the models from `app`.
6. Create the migration file, then fill in its upgrade and downgrade steps:
   ```bat
   alembic revision --rev-id 0001 -m "create flights and bookings"
   ```
7. Run `alembic upgrade head`.
8. In `pytest.ini`, set `testpaths = tests` and `pythonpath = .`. This stops pytest from picking up the SDK's own tests later.
9. Write a test that runs the migration on a temporary database and checks both tables and their columns.

**Done when**

- [x] `flights.db` exists and has both tables
- [x] `alembic downgrade base`, then `alembic upgrade head`, both work
- [x] `pytest` passes

**Commit:** `Add database models and migration`

---

## Phase 3: Load sample data

**Goal:** One command fills the empty database.

**Files:** `seed_data.sql`, `app/seed.py`, `tests/test_seed.py`

**Steps**

1. In `seed_data.sql`, add:
   - a 100-seat flight with a few bookings
   - a small flight that is already full, so a reviewer can see the 409 error right away
   - a flight with one seat left
   - a flight with no bookings
2. Check the math. `available_seats` must equal `total_seats` minus the bookings on that flight.
3. Wrap the inserts in one transaction, so a failure leaves nothing half loaded.
4. In `app/seed.py`, run the SQL file only if the `flights` table is empty. Running it twice must be safe.

**Done when**

- [x] `python -m app.seed` loads the data
- [x] Running it again changes nothing
- [x] A test confirms the seat math for every seeded flight

**Commit:** `Add seed data`

---

## Phase 4: Add and list flights

**Goal:** `POST /flights/` and `GET /flights/` work.

**Files:** `app/schemas.py`, `app/services/flights.py`, `app/routers/flights.py`, `main.py`, `tests/conftest.py`, `tests/test_flights.py`

**Steps**

1. In `app/schemas.py`, add `FlightCreate` and `FlightRead` with the input rules above. Reject unknown fields.
2. In the service, write `create_flight` and `list_flights`. The server sets `available_seats` equal to `total_seats`. The client can't send it.
3. Add the optional `code` search. It should ignore upper and lower case and match part of a code.
4. In the router, add the two endpoints. Tag them `flights`. Use the operation IDs `create_flight` and `list_flights`. These become the SDK method names.
5. Pass the session in with `Depends(get_db)`.
6. In `tests/conftest.py`, make a temporary database file and replace `get_db` with it. Tests must never touch `flights.db`.

**Done when**

- [x] Both endpoints work in Swagger UI
- [x] Tests cover add, list, search, blank code, 0 seats, and a missing field
- [x] `pytest` passes

**Commit:** `Add create and list flight endpoints`

---

## Phase 5: Book a seat

**Goal:** Booking works and overbooking is impossible. This is the trick logic, so take your time.

**Files:** `app/schemas.py`, `app/errors.py`, `app/services/bookings.py`, `app/routers/flights.py`, `main.py`, `tests/test_bookings.py`, `tests/test_overbooking.py`

**Steps**

1. Add `BookingCreate` and `BookingRead` to the schemas.
2. In `app/errors.py`, add `NotFoundError` (404), `FlightFullError` (409), and one handler that turns them into JSON. Register the handler in `main.py`.
3. In the service, write `book_seat`. Take the seat with one SQL statement:
   ```sql
   UPDATE flights
   SET available_seats = available_seats - 1
   WHERE id = ? AND available_seats > 0
   ```
4. If no row changed, look up the flight. Missing means 404. Found means it is full, so 409.
5. If a row changed, insert the booking and commit. Both steps go in one transaction.
6. Add `POST /flights/{id}/book` with the tag `flights` and the operation ID `book_flight`.

**Don't do this:** read the seat count, check it in Python, then update it. Two requests can both read "1 seat left" and both book it.

**Done when**

- [x] 100 bookings on a 100-seat flight pass and the 101st returns 409
- [x] 20 requests at the same time for one last seat give exactly 1 booking
- [x] A missing flight returns 404
- [x] `pytest` passes

**Commit:** `Add seat booking with overbooking protection`

---

## Phase 6: Cancel a booking

**Goal:** Canceling frees exactly one seat.

**Files:** `app/services/bookings.py`, `app/routers/bookings.py`, `main.py`, `tests/test_bookings.py`

**Steps**

1. In the service, write `cancel_booking`. Delete the booking first and check that a row was really deleted.
2. If nothing was deleted, return 404 and don't touch the seats.
3. If it was deleted, add one seat back in the same transaction.
4. Add `DELETE /bookings/{id}` with the tag `bookings` and the operation ID `cancel_booking`. Return 204.

**Done when**

- [x] Canceling raises `available_seats` by one
- [x] Canceling the same booking twice gives 404 and adds no extra seat
- [x] A full flight can be booked again after one cancel
- [x] `pytest` passes

**Commit:** `Add booking cancellation`

---

## Phase 7: Finish error handling

**Goal:** Every error is clean JSON in the same format.

**Files:** `app/errors.py`, `app/schemas.py`, `app/routers/flights.py`, `app/routers/bookings.py`, `main.py`, `tests/test_errors.py`

**Steps**

1. Add an `ErrorResponse` schema with one field, `detail`.
2. Replace FastAPI's default 422 body with the same format. Name the field that failed.
3. Handle database errors. Return 503 if the database is locked and 500 for anything else. Log the real error, but never send it to the client.
4. List every possible error on each endpoint, so Swagger UI and the SDK show them.
5. Allow the frontend address `http://localhost:3000` with CORS.
6. Register a handler for SQLAlchemy errors, not only for `Exception`. FastAPI's catch-all handler runs outside CORS, so the browser would hide that response from the frontend.

**Done when**

- [x] Tests cover 404, 409, 422, 500, and 503
- [x] No response contains a stack trace
- [x] Swagger UI lists the errors for each endpoint
- [x] `pytest` passes

**Commit:** `Add consistent error handling`

---

## Phase 8: Generate the Python SDK

**Goal:** A generated SDK that works with the import lines in the PDF.

**Files:** `flight_sdk/` (generated), `sdk_demo.py`, `requirements.txt`

**Steps**

1. Start the API with `python main.py`.
2. In a second window, from the project root, run:
   ```bat
   npm install -g @openapitools/openapi-generator-cli
   openapi-generator-cli generate -i http://localhost:8000/openapi.json -g python -o flight_sdk --package-name flight_sdk
   ```
3. Install it with `pip install ./flight_sdk`. Then add `./flight_sdk` as a line in `requirements.txt`.
4. In `sdk_demo.py`, list flights, book a seat, and cancel that booking. Use `FlightsApi` and `BookingsApi`.

**Why `--package-name`?** Without it, the package is named `openapi_client`, and the PDF's import fails.

**Never edit the generated files.** If the API changes, generate the SDK again.

**Done when**

- [x] `python sdk_demo.py` lists, books, and cancels
- [x] `from flight_sdk.api.flights_api import FlightsApi` works
- [x] `pytest` still passes

**Commit:** `Generate Python SDK`

---

## Phase 9: Frontend, show and search flights

**Goal:** A React page that lists flights from the API.

**Files:** `frontend/package.json`, `index.html`, `vite.config.js`, `src/main.jsx`, `src/App.jsx`, `src/api.js`, `src/styles.css`, `src/hooks/useFlights.js`, `src/components/SearchBar.jsx`, `src/components/FlightList.jsx`

**Steps**

1. **Delete the empty `package.json`.** npm can't read an empty one. Then run:
   ```bat
   cd frontend
   npm init -y
   npm install react react-dom axios
   npm install -D vite @vitejs/plugin-react
   ```
2. In `package.json`, add `"type": "module"` and set the `start` script to `vite`. The PDF uses `npm start`.
3. In `vite.config.js`, turn on the React plugin and set the port to 3000.
4. In `src/api.js`, set up Axios with the address `http://localhost:8000`. Add one function per endpoint and one that turns an error into a message.
5. Keep the last slash in `/flights/`. Without it, every call gets redirected.
6. Show the code, total seats, and available seats for each flight. Add the search box.
7. Show a clear message while loading, when nothing matches, and when the API is off.

**Done when**

- [x] `npm start` opens the page at `http://localhost:3000`
- [x] The seeded flights appear and search works
- [x] Stopping the API shows an error message, not a blank page

**Commit:** `Add flight list and search`

---

## Phase 10: Frontend, book a seat

**Goal:** Users can book from the page.

**Files:** `src/components/BookingForm.jsx`, `src/components/FlightList.jsx`, `src/hooks/useSavedBookings.js`, `src/App.jsx`

**Steps**

1. Add a Book button to each flight. It opens a form for the passenger name.
2. Turn off the button while a request is running, so a double click doesn't book twice.
3. On success, show the booking ID and refresh the seat count.
4. On failure, show the message from the API.
5. Save the booking ID, flight code, and name in the browser. Phase 11 needs them.
6. Keep the Book button active on a full flight, so a reviewer can see the 409 message.

**Done when**

- [x] Booking lowers the seat count by one
- [x] The full flight shows "Flight is fully booked"
- [x] A blank name shows an error

**Commit:** `Add seat booking form`

---

## Phase 11: Frontend, cancel a booking

**Goal:** Users can cancel from the page.

**Files:** `src/components/MyBookings.jsx`, `src/components/CancelById.jsx`, `src/App.jsx`

**Steps**

1. In `MyBookings.jsx`, list the saved bookings with a Cancel button.
2. In `CancelById.jsx`, add a box to cancel by booking ID. This covers seeded bookings.
3. After a cancel, remove the booking from the list and refresh the seats.
4. If the API returns 404, remove it from the list too and show the message.

**Done when**

- [x] Canceling raises the seat count by one
- [x] The list is still there after a page refresh
- [x] An unknown ID shows "Booking not found"

**Commit:** `Add booking cancellation to frontend`

---

## Phase 12: Windows scripts

**Goal:** Two scripts set up and start everything.

**Files:** `setupdev.bat`, `runapplication.bat`

**Steps**

1. Start from the PDF samples and make only the fixes in the table below.
2. Start each script with `cd /d "%~dp0"`, so a double click works from any folder.
3. Stop with a clear message if a step fails.

| PDF sample | Problem | Fix |
|---|---|---|
| `python main.py`, then `npm start` | The backend never exits, so the frontend never starts | Open the backend in its own window with `start` |
| `npm install` in a `.bat` file | npm is a batch file too. Without `call`, the script stops there | Use `call npm install` and `call npm start` |
| `setupdev.bat` | Never loads `seed_data.sql` | Add `python -m app.seed` after `alembic upgrade head` |
| `pip` and `alembic` in `setupdev.bat` | Windows can block the unsigned `pip.exe` and `alembic.exe` | Use `python -m pip` and `python -m alembic` |

**Done when**

- [x] `setupdev.bat` ends with "Setup complete."
- [x] `runapplication.bat` starts both the backend and the frontend
- [x] Running `setupdev.bat` twice causes no errors

**Commit:** `Add setup and run scripts`

---

## Phase 13: README and full test on a fresh copy

**Goal:** A reviewer can run the project with no help.

**Files:** `README.md`

**Steps**

1. Read the README against the finished app. Fix anything that changed.
2. Delete the "Status" line at the top of the README.
3. Reset the sample data. Delete `flights.db`, then run `alembic upgrade head` and `python -m app.seed`.
4. Copy the project to a new folder. Leave out `env` and `node_modules`.
5. In the new folder, follow only the README.
6. Go through both checklists below.

**Evaluation criteria**

- [ ] **Code quality:** routers hold no SQL and no business rules
- [ ] **API:** all four endpoints work in Swagger UI
- [ ] **Error handling:** bad input gives a clear 4xx message
- [ ] **SDK:** generated by the CLI, and `sdk_demo.py` runs
- [ ] **Frontend:** search, book, and cancel work through the API
- [ ] **Scripts:** both `.bat` files work on a fresh copy
- [ ] **Unit tests:** `pytest` passes
- [ ] **Documentation:** the README covers setup and running
- [ ] **Trick logic:** the 101st booking is rejected

**Deliverables**

- [ ] Backend source code
- [ ] SQLite database and migration files
- [ ] React frontend code
- [ ] Python SDK
- [ ] `setupdev.bat` and `runapplication.bat`
- [ ] Backend unit tests
- [ ] README

**Commit:** `Finish README and final checks`

---

## Phase 14: Bonus features

**Goal:** Earn the bonus points. Start only after Phase 13 passes.

**Files:** `src/hooks/useFlights.js`, `src/components/SeatBar.jsx`, `src/components/FlightList.jsx`, `src/styles.css`

**Steps**

1. **Live updates:** call `GET /flights/` every 5 seconds. This needs no new endpoint.
2. **Chart:** show a bar for each flight with seats sold and seats left. Use plain CSS, no library.
3. Add both features to the README.
4. Repeat the fresh copy test from Phase 13.

**Done when**

- [ ] A booking in one browser tab shows up in another within 5 seconds
- [ ] The bars match the seat numbers

**Commit:** `Add live seat counts and seat chart`

---

# Notes

## Decisions

- **No `GET /bookings`.** The PDF lists four endpoints, so this project has four. The browser saves your booking IDs instead.
- **Duplicate flight codes are allowed.** The PDF gives no rule against them.
- **Booking IDs can be reused.** With the PDF's table, SQLite can give the newest canceled booking's ID to the next booking. The table stays as the PDF wrote it, and the README says so.

## Be ready to explain

- Why one SQL update stops overbooking, and why "check, then update" does not
- What `get_db` does and how the tests replace it
- Why a full flight returns 409 and not 400
- Why each batch file differs from the PDF sample

## If you run short on time

1. Skip Phase 14. It is only a bonus.
2. Keep the frontend plain. The PDF says style is not a priority.
3. Never skip Phase 5, Phase 12, or Phase 13.
