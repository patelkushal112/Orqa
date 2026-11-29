# Purpose: Convert LaTeX to PDF using Node.js and run Python scripts
FROM node:18-slim

# Install essential build tools, LaTeX packages, and Python
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        texlive-latex-base \
        texlive-latex-extra \
        texlive-fonts-recommended \
        texlive-fonts-extra \
        ghostscript \
        # --- Added for Python ---
        python3 \
        python3-pip \
        python3-venv \
    && rm -rf /var/lib/apt/lists/* \
    && apt-get clean

# Set the working directory inside the container
WORKDIR /app

# --- Python venv Setup ---
# Copy Python requirements file first for caching
COPY server/requirements.txt ./

# If you have Python scripts, copy them now (e.g., Qgen.py)
COPY server/Qgen.py ./

# Create the virtual environment
RUN python3 -m venv /app/venv

# Install Python dependencies into the venv, using the venv's pip
# Using --no-cache-dir keeps the image size smaller
RUN /app/venv/bin/pip install --no-cache-dir -r requirements.txt
# --- End of Python Setup ---


# --- Node.js Setup ---
# Copy package.json and package-lock.json to leverage Docker cache
COPY package*.json ./

# Install Node.js dependencies
RUN npm install

# Copy the rest of your application code
# This now includes your Python and Node.js source files
COPY server/ ./

# Command to run your application when the container starts
CMD ["node", "server.js"]