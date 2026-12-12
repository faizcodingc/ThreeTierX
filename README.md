# Employee Directory — 3-Tier Website Deployment Project

A small, practical application for learning how a website moves from source code to a live server.

## Architecture

- **Presentation tier:** HTML, CSS and JavaScript served by Nginx.
- **Application tier:** Node.js and Express REST API.
- **Data tier:** MySQL database.
- **Local container setup:** Docker Compose.

Browser requests go to Nginx. Nginx serves the website and forwards `/api/...` requests to the backend container. The backend reads and writes employee records in MySQL.

## Run locally with Docker

1. Install and start Docker Desktop (or Docker Engine with the Compose plugin).
2. Copy `.env.example` to `.env` and change the sample passwords.
3. From this project folder, run:

   ```bash
   docker compose up --build -d
   ```

4. Open <http://localhost:8080> in your browser.
5. Check running containers:

   ```bash
   docker compose ps
   ```

6. View logs when troubleshooting:

   ```bash
   docker compose logs -f
   ```

7. Stop the project:

   ```bash
   docker compose down
   ```

The MySQL data is stored in a named Docker volume. `docker compose down` does not delete that volume. To reset the demo database and remove its stored data, run `docker compose down -v` (this permanently deletes the local database volume).

## API endpoints

- `GET /api/health` — backend and database health check.
- `GET /api/employees` — list employees.
- `POST /api/employees` — create an employee.
- `PUT /api/employees/:id` — update an employee.
- `DELETE /api/employees/:id` — delete an employee.

## Deployment learning path

1. Run and understand this application locally.
2. Push the source code to GitHub.
3. Create a GitHub Actions CI/CD workflow.
4. Build frontend and backend Docker images.
5. Push images to Docker Hub.
6. Launch an AWS EC2 Linux server and deploy the containers there.
7. Configure access, domain and HTTPS.

Do not commit the real `.env` file or production passwords to GitHub. For the later CI/CD steps, use GitHub Actions Secrets and server-side environment variables.
