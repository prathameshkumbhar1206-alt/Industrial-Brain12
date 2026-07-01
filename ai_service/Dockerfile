FROM python:3.11-slim

WORKDIR /app

# Install system dependencies needed for compiling AI packages
RUN apt-get update && apt-get install -y gcc g++ libc-dev

# Install python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir --default-timeout=1000 --extra-index-url https://download.pytorch.org/whl/cpu -r requirements.txt

# Copy application
COPY . .

# Expose port
EXPOSE 8001

# Start server
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8001"]
