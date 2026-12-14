# Sanjan Saree Collection

A full-stack MERN e-commerce web application for buying sarees online.

**Live website:** https://sanjana-saree.vercel.app

## Features

- User registration and login (JWT authentication, password hashing)
- Browse sarees with search, fabric, occasion and price filters
- Shop by occasion (wedding, festival, office, party)
- Saree detail page with ratings and reviews
- Shopping cart and checkout with Cash on Delivery
- My Orders page with order status tracking
- Admin panel to add, edit and delete sarees and to update order status

## Tech Stack

- **Frontend:** React.js, Tailwind CSS, React Router, Axios
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas (Mongoose)
- **Authentication:** JWT, bcryptjs
- **Deployment:** Vercel (frontend), Render (backend)

## Project Structure

- `frontend/` - React application (pages, components, context)
- `backend/` - Express API (models, controllers, routes, middleware)

## Run Locally

1. Clone the repository.
2. Backend: `cd backend`, run `npm install`, create a `.env` file with `PORT`, `MONGO_URI` and `JWT_SECRET`, then run `npm run dev`.
3. Frontend: `cd frontend`, run `npm install`, create a `.env` file with `VITE_API_URL=http://localhost:5000/api`, then run `npm run dev`.

## Author

Namrata Giri, BSc Computer Science