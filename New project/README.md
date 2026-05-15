# Online Food Ordering System

FoodieHub is a front-end college project prototype for an online food ordering system. It includes user login, food browsing, category filtering, cart management, checkout, order tracking, and an admin panel.

## How to Run

Open `index.html` in a browser.

No server is required because the demo stores data in browser `localStorage`.

## Features

- User login and registration style form
- Food menu with search and category filter
- Add, remove, and update cart quantity
- Checkout with address and payment method
- Order history with status tracking
- Admin food add, edit, and delete
- Admin order status updates
- MySQL schema in `database.sql`

## Suggested Backend Upgrade

Use the included `database.sql` with:

- Java Servlet + JSP
- JDBC
- MySQL
- Apache Tomcat

Recommended backend modules:

- `LoginServlet`
- `RegisterServlet`
- `FoodServlet`
- `CartServlet`
- `OrderServlet`
- `AdminFoodServlet`
- `AdminOrderServlet`

## Demo Login

Use any name, email, and a password of at least 6 characters.

## Notes

The current version is intentionally easy to run and present. A Java Servlet/JSP backend can later replace the `localStorage` logic in `assets/js/app.js`.
