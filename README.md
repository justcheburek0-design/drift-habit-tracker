# Drift — Gamified Habit Tracker

Drift is a full-stack habit tracking platform with a unique "drift" mechanic where habits grow and decay over time. Features social accountability through bets, challenges, and global leaderboards.

## Key Features

- **Drift Engine**: Habits have a drift score (0-100) that grows with consistency and decays with neglect
- **Drift Levels**: 6 visual levels from Critical to Unbreakable
- **Betting System**: Place stakes on your habits — real consequences for failure
- **1v1 Challenges**: Challenge friends to habit competitions
- **Global Leaderboards**: Compete on drift score, streaks, and points
- **Notifications**: Milestone alerts, decay warnings, bet results

## Tech Stack

- **Backend**: Python, FastAPI, SQLAlchemy (async), PostgreSQL, JWT
- **Frontend**: React 18, Vite, Zustand, React Router, Tailwind CSS
- **Deploy**: Caddy, Cloudflare DNS, systemd

## Quick Start

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Run Tests
```bash
cd backend
python -m pytest tests/ -v
```

## API Documentation

Once running, visit `http://localhost:8000/docs` for interactive Swagger docs.

## Project Structure

```
drift/
├── backend/
│   ├── app/
│   │   ├── api/          # API routers (auth, habits, bets, challenges, etc.)
│   │   ├── core/         # Config, database, security
│   │   ├── models/       # SQLAlchemy ORM models
│   │   └── services/     # Business logic (drift engine, habit service, etc.)
│   ├── tests/            # Pytest test suite
│   ├── main.py           # FastAPI entry point
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/   # React components (DriftOrb, HabitCard, etc.)
│   │   ├── pages/        # Page components (Dashboard, Habits, Bets, etc.)
│   │   ├── hooks/        # Zustand stores
│   │   ├── services/     # API client
│   │   └── styles/       # CSS (Tailwind)
│   ├── public/
│   └── package.json
└── README.md
```

## License

MIT
