# TripMate - Frontend (Ibrahim)

## Run
    npm install
    cp .env.example .env     # VITE_USE_MOCK=true works without a backend
    npm run dev

## Switch to the real API
Set `VITE_USE_MOCK=false` and `VITE_API_URL` in `.env`.
Expected endpoints (agree on these with Abdallah):

| Method | Path                       | Body / Query                                  | Returns            |
|--------|----------------------------|-----------------------------------------------|--------------------|
| POST   | /auth/register             | { name, email, password }                     | { token, user }    |
| POST   | /auth/login                | { email, password }                           | { token, user }    |
| GET    | /attractions               | ?search&city&category&minRating&sort          | [attraction]       |
| GET    | /attractions/:id           |                                               | attraction         |
| GET    | /reviews                   | ?attraction=<id>                              | [review]           |
| POST   | /reviews (JWT)             | { attraction, rating, comment }               | review             |

`user` = { _id, name, email, role }  ("user" or "admin").

## Slots for Salih
Replace `components/MapView.jsx` and `components/WeatherWidget.jsx`; keep their props.
