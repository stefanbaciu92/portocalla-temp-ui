# portocalla-temp-ui

Temporary React UI for portocalla-api, run with Docker on http://localhost:5555.

| Command | What it does |
| --- | --- |
| `docker compose up` | Starts the UI. Changes in `src` show up at once. |
| `docker compose up --build` | The same, after changing anything outside `src`. |
| `docker compose down` | Stops the UI. Does not touch the API or its data. |

Start the API first, from its own folder.

The home page shows every active product with its main image, and can be filtered by category. Admins also see inactive products, greyed out and last. The order is set by dragging on the admin Products page, for the whole shop and per category. A click on an active product opens its own page. Hovering over the user icon opens a menu. Each role sees its own pages:

| Role | Pages |
| --- | --- |
| Guest | Login / Sign up |
| Customer | Profile, My orders, Log out |
| Admin | Categories, Products, Orders, Log out |

The API's login token is kept in `localStorage` as `portocalla_token`. To use an API at another address, set `VITE_API_URL`.
