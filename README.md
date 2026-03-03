RoadGuard – Accident-Prone Area Heatmap System 

A full-stack civic-tech web application that enables communities to report road hazards such as accidents, potholes, near-misses, and poor lighting conditions.

The system aggregates these reports and generates a dynamic heatmap to visually highlight high-risk road segments in real time.

This project focuses on public safety, geospatial intelligence, and crowd-powered awareness.

✨ Core Capabilities
🗺️ Interactive Map Interface

Built using Leaflet.js, the application provides a responsive full-screen dark-mode map for intuitive interaction.

📍 Community Reporting

Users can click anywhere on the map to drop a location marker and submit structured incident data.

🔥 Weighted Heatmap Visualization

Incidents are assigned severity-based weights:

High Severity → Weight 1.0

Medium Severity → Weight 0.6

Low Severity → Weight 0.3

These weights dynamically influence heat intensity, allowing clearer identification of danger zones.

📡 Real-Time Location Detection

Integrated browser Geolocation API enables quick navigation to the user’s current position.

🚓 Emergency Dispatch Simulation

A high-priority reporting toggle signals the backend to simulate an emergency dispatch workflow.

🎛 Dynamic Filtering

Users can toggle between hazard categories (Accidents, Potholes, Lighting Issues) to isolate specific risk types instantly.

🛠 Technology Stack
🔹 Frontend

HTML5

Vanilla JavaScript

Tailwind CSS (CDN)

Leaflet.js

Leaflet.heat plugin

🔹 Backend

Python

FastAPI (async REST architecture)

🔹 Database

SQLite

SQLAlchemy ORM

Easily scalable to PostgreSQL

🚀 Running Locally
1️⃣ Prerequisites

Python 3.8 or higher

2️⃣ Clone the Repository
git clone https://github.com/Rithish-2914/accident-prone-area-heatmap.git
cd accident-prone-area-heatmap
3️⃣ Install Backend Dependencies
pip install fastapi uvicorn sqlalchemy pydantic
4️⃣ Launch the Application
python -m uvicorn backend.main:app --reload

Or:

uvicorn backend.main:app --reload
5️⃣ Access in Browser

Open:

http://127.0.0.1:8000
📂 Project Structure
├── backend/
│   ├── main.py          # API endpoints and business logic
│   ├── models.py        # Database schemas
│   └── database.py      # SQLite configuration
├── frontend/
│   ├── index.html       # Main UI layout
│   ├── styles.css       # Custom dark map styling
│   └── script.js        # Heatmap + API logic
├── incidents.db         # Auto-generated database file
└── README.md
🎯 Project Objective

This system aims to:

Increase public road safety awareness

Visualize accident patterns using geospatial aggregation

Provide actionable data insights for communities

Demonstrate scalable civic-tech architecture

👨‍💻 Created By

Bajjuri Rithish
GitHub: https://github.com/Rithish-2914