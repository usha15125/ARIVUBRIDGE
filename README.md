# ARIVUBRIDGE

**Team:** Epistara  
**Hackathon:** GHCI 27  
**Problem Statement:** PS2 – Accessible Learning

## Overview

**ARIVUBRIDGE** is a multilingual, GenAI-powered personalised learning platform designed to make learning more accessible. It identifies students' possible learning difficulties using a **Learning Gap Fingerprint (LGF)** and provides personalised learning assistance tailored to each learner's needs.

## Technology Stack

- **Frontend:** React, TypeScript, Tailwind CSS
- **Backend:** Python, FastAPI
- **Database:** PostgreSQL with `pgvector`
- **AI / GenAI:** Google Gemini API

## Project Structure

```text
ARIVUBRIDGE/
├── frontend/      # React + TypeScript + Tailwind CSS web application
├── backend/       # Python + FastAPI backend service
├── database/      # Database schema, migrations, and vector setup
├── docs/          # Architecture notes, diagrams, and documentation
├── assets/        # Images, icons, and static media resources
├── .env.example   # Template for required environment variables (placeholders only)
├── .gitignore     # Files and folders excluded from Git version control
└── README.md      # Project overview and documentation
```

## Current Status

Initial repository structure created. Packages, application code, database configuration, and API integrations have not been added yet.

## Environment Variables

Copy `.env.example` to `.env` when setup begins and fill in your local values. Never commit real API keys, passwords, or `.env` files to Git.
