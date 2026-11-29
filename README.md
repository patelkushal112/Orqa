# Orqa
This application is designed to make teachers lives simpler by leveraging AI to generate questions for educational purposes. The webapp supports multiple question formats, including multiple-choice and written-response questions, integrates tools for validation, similarity checks, and latex PDF generation.

## Features

- **AI-Powered Question Generation**: Automatically generate multiple-choice and written-response questions using advanced AI models.
- **Question Validation**: Validate answers and choices with AI to ensure accuracy and quality.
- **Duplicate Detection**: Avoid adding duplicate or highly similar questions to the database.
- **PDF Export**: Generate and download question sets in PDF format for easy distribution.
- **Interactive UI**: A user-friendly interface built with React and TailwindCSS for seamless navigation.
- **Database Integration**: Store and manage questions in a MongoDB database.

## Tech Stack

### Frontend
- **React**: A JavaScript library for building user interfaces.
- **Vite**: A fast build tool for modern web projects.
- **TailwindCSS**: A utility-first CSS framework for styling.

### Backend
- **Node.js**: A JavaScript runtime for server-side development.
- **Express**: A web framework for building RESTful APIs.
- **MongoDB**: A NoSQL database for storing questions and related data.
- **Python**: Used for advanced question processing and AI integration.

### AI Integration
- **Google Generative AI**: Used for generating and validating questions.
- **Groq**: Provides additional AI capabilities for answer validation and similarity checks.

## Folder Structure

### Frontend ([`src`](src))
- **`components/`**: React components for the UI.
- **`assets/`**: Static assets like images and fonts.
- **`context/`**: Context providers for state management.

### Backend ([`server`](server))
- **`controllers/`**: Handles API logic (e.g., question generation, PDF export).
- **`routes/`**: Defines API endpoints.
- **`middleware/`**: Middleware for authentication and validation.
- **`utils/`**: Utility functions for backend operations.
