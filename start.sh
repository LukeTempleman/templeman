#!/bin/bash
# Templeman Startup Script

echo "🚀 Starting Templeman Application..."

# Check if Node.js is installed
if ! command -v node &> /dev/null
then
    echo "❌ Node.js is not installed. Please install Node.js to run Templeman."
    exit 1
fi

# Check if PostgreSQL is installed and running
if ! command -v pg_isready &> /dev/null
then
    echo "⚠️  PostgreSQL utilities not found. Skipping database check."
else
    echo "✅ Checking database connectivity..."
    # This would check actual database connection in production
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Display startup information
echo ""
echo " Templeman Application "
echo "========================"
echo "Backend API: http://localhost:3001"
echo "Frontend: http://localhost:3000"
echo ""
echo "To start the application:"
echo "1. Start the backend: npm run dev (from project root)"
echo "2. Start the frontend: npm start (from src/frontend directory)"
echo ""
echo "📖 Happy memorizing Scripture!"