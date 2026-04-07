# Movie Recommendation System

A modern, production-level movie recommendation web app built with Flask and TMDB API.

## Features

- **AI-Powered Recommendations**: Uses machine learning (CountVectorizer + Cosine Similarity) to suggest similar movies
- **Modern Netflix-Style UI**: Clean, responsive design with hover effects and smooth animations
- **Smart Search**: Autocomplete search bar with real-time suggestions
- **Rich Movie Details**: Displays posters, ratings, and release years fetched from TMDB
- **Performance Optimized**: Caches TMDB API responses to reduce load times
- **Error Handling**: Graceful fallbacks for API failures and missing data

## Tech Stack

- **Backend**: Flask (Python)
- **ML**: Scikit-learn (CountVectorizer, Cosine Similarity)
- **API**: TMDB (The Movie Database)
- **Frontend**: HTML, CSS, JavaScript
- **Caching**: Flask-Caching

## Setup Instructions

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Get TMDB API Key

1. Go to [TMDB](https://www.themoviedb.org/) and create an account
2. Navigate to Settings > API
3. Request an API key
4. Copy your API key

### 3. Set Environment Variable

**Windows (PowerShell):**
```powershell
$env:TMDB_API_KEY="your_api_key_here"
```

**Windows (Command Prompt):**
```cmd
set TMDB_API_KEY=your_api_key_here
```

**macOS/Linux:**
```bash
export TMDB_API_KEY="your_api_key_here"
```

### 4. Run the Application

```bash
python app.py
```

### 5. Open in Browser

Navigate to: `http://127.0.0.1:5000`

## Project Structure

```
movie-recommendation/
├── app.py                 # Main Flask application
├── movies.csv            # Movie dataset (id, title, genre, overview)
├── requirements.txt      # Python dependencies
├── templates/
│   └── index.html        # Frontend template
└── README.md            # This file
```

## How It Works

1. **Data Loading**: Loads movies from `movies.csv` and creates feature vectors using genre + overview
2. **Recommendation Engine**: Uses cosine similarity to find movies with similar content
3. **API Integration**: Fetches movie posters, ratings, and years from TMDB
4. **Caching**: Stores API responses for 1 hour to improve performance
5. **Frontend**: Modern UI with search autocomplete and responsive grid layout

## API Endpoints

- `GET /` - Main page with search and recommendations
- `POST /` - Process movie search and show recommendations
- `GET /autocomplete` - Returns movie title suggestions for search

## Customization

- **Dataset**: Replace `movies.csv` with your own movie data (keep same columns)
- **Styling**: Modify `templates/index.html` CSS for custom themes
- **ML Model**: Adjust `CountVectorizer` parameters in `app.py` for different recommendation behavior

## Troubleshooting

- **No posters showing**: Check your TMDB API key is set correctly
- **Slow loading**: API responses are cached; first requests may be slower
- **Search not working**: Ensure `movies.csv` is in the project root

## License

This project is open source and available under the MIT License.