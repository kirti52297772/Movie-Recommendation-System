from flask import Flask, render_template, request, jsonify
import pandas as pd
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import requests
import os
from flask_caching import Cache

app = Flask(__name__)

# Configure caching
cache = Cache(app, config={'CACHE_TYPE': 'simple'})

# Load the movie dataset from the root project folder.
DATA_PATH = os.path.join(os.path.dirname(__file__), 'movies.csv')

TMDB_API_KEY = "2ec311991ebebbc970e14a6792e625b9"
PLACEHOLDER_POSTER = 'https://via.placeholder.com/500x750?text=No+Image'


def load_movies():
    """Load movies.csv and build combined tags for recommendation."""
    df = pd.read_csv(DATA_PATH)
    df = df[['id', 'title', 'genre', 'overview']].copy()
    df['genre'] = df['genre'].fillna('')
    df['overview'] = df['overview'].fillna('')
    df['tags'] = df['genre'] + ' ' + df['overview']
    return df


movies_df = load_movies()
indices = pd.Series(movies_df.index, index=movies_df['title'].str.lower()).drop_duplicates()
vectorizer = CountVectorizer(max_features=5000, stop_words='english')
count_matrix = vectorizer.fit_transform(movies_df['tags'])
cosine_sim = cosine_similarity(count_matrix, count_matrix)


@cache.memoize(timeout=3600)  # Cache for 1 hour
def fetch_backdrop(movie_title):
    """Fetch backdrop image from TMDB for the given movie title."""
    if not TMDB_API_KEY:
        return 'https://via.placeholder.com/1920x1080/141414/ffffff?text=MovieStream'

    search_url = 'https://api.themoviedb.org/3/search/movie'
    params = {
        'api_key': TMDB_API_KEY,
        'query': movie_title,
        'language': 'en-US',
        'page': 1,
        'include_adult': 'false',
    }

    try:
        response = requests.get(search_url, params=params, timeout=10)
        response.raise_for_status()
        data = response.json()

        results = data.get('results', [])
        if results:
            movie = results[0]
            backdrop_path = movie.get('backdrop_path')
            if backdrop_path:
                backdrop_url = f'https://image.tmdb.org/t/p/original{backdrop_path}'
                # Validate backdrop URL
                try:
                    backdrop_response = requests.head(backdrop_url, timeout=5)
                    if backdrop_response.status_code == 200:
                        return backdrop_url
                except:
                    pass

        # Fallback to a default backdrop or placeholder
        return 'https://via.placeholder.com/1920x1080/141414/ffffff?text=MovieStream'

    except requests.RequestException as error:
        print(f'TMDB backdrop error for "{movie_title}": {error}')
        return 'https://via.placeholder.com/1920x1080/141414/ffffff?text=MovieStream'
    except Exception as error:
        print(f'Unexpected backdrop error for "{movie_title}": {error}')
        return 'https://via.placeholder.com/1920x1080/141414/ffffff?text=MovieStream'


@cache.memoize(timeout=3600)  # Cache for 1 hour
def fetch_movie_details(movie_title):
    """Fetch poster, rating, and release year from TMDB for the given movie title."""
    if not TMDB_API_KEY:
        return {
            'poster': PLACEHOLDER_POSTER,
            'rating': 'N/A',
            'year': 'N/A'
        }

    search_url = 'https://api.themoviedb.org/3/search/movie'
    params = {
        'api_key': TMDB_API_KEY,
        'query': movie_title,
        'language': 'en-US',
        'page': 1,
        'include_adult': 'false',
    }

    try:
        response = requests.get(search_url, params=params, timeout=10)
        response.raise_for_status()
        data = response.json()

        results = data.get('results', [])
        if not results:
            # No results found, return placeholder
            return {
                'poster': PLACEHOLDER_POSTER,
                'rating': 'N/A',
                'year': 'N/A'
            }

        movie = results[0]
        poster_path = movie.get('poster_path')

        if poster_path:
            poster_url = f'https://image.tmdb.org/t/p/w500{poster_path}'
            try:
                poster_response = requests.head(poster_url, timeout=5)
                if poster_response.status_code != 200:
                    poster_url = PLACEHOLDER_POSTER
            except:
                poster_url = PLACEHOLDER_POSTER
        else:
            poster_url = PLACEHOLDER_POSTER

        rating = movie.get('vote_average')
        if rating is not None:
            rating = f"{rating:.1f}"
        else:
            rating = 'N/A'

        release_date = movie.get('release_date', '')
        year = release_date[:4] if release_date else 'N/A'

        return {
            'poster': poster_url,
            'rating': rating,
            'year': year
        }

    except requests.RequestException as error:
        print(f'TMDB API error for "{movie_title}": {error}')
        return {
            'poster': PLACEHOLDER_POSTER,
            'rating': 'N/A',
            'year': 'N/A'
        }
    except Exception as error:
        print(f'Unexpected error fetching details for "{movie_title}": {error}')
        return {
            'poster': PLACEHOLDER_POSTER,
            'rating': 'N/A',
            'year': 'N/A'
        }


def recommend(movie_name):
    """Return up to 5 similar movie titles based on cosine similarity."""
    movie_name = movie_name.strip().lower()

    # Find the best matching movie (case-insensitive, partial matching)
    best_match = None
    best_score = 0

    for title in movies_df['title']:
        title_lower = title.lower()
        # Exact match gets highest priority
        if title_lower == movie_name:
            best_match = title
            break
        # Partial match scoring
        elif movie_name in title_lower:
            # Prefer matches at the beginning
            score = len(movie_name) / len(title_lower)
            if title_lower.startswith(movie_name):
                score += 0.5
            if score > best_score:
                best_score = score
                best_match = title

    if not best_match:
        return None

    # Get the index of the best matching movie
    movie_index = movies_df[movies_df['title'] == best_match].index[0]
    similarity_scores = list(enumerate(cosine_sim[movie_index]))
    similarity_scores = sorted(similarity_scores, key=lambda x: x[1], reverse=True)

    recommendations = []
    for index, score in similarity_scores:
        if index == movie_index:
            continue
        recommendations.append(movies_df.iloc[index]['title'])
        if len(recommendations) >= 5:
            break

    return recommendations


@app.route('/', methods=['GET', 'POST'])
def index():
    """Render the homepage and show recommendations after form submission."""
    error = None
    selected_movie = ''
    recommendations = []

    if request.method == 'POST':
        selected_movie = request.form.get('movie_title', '').strip()
        if not selected_movie:
            error = 'Please enter a movie title.'
        else:
            recommended_titles = recommend(selected_movie)
            if recommended_titles is None:
                error = f'No movie found matching "{selected_movie}". Please check the spelling or try another title.'
            else:
                for title in recommended_titles:
                    details = fetch_movie_details(title)
                    recommendations.append({
                        'title': title,
                        'poster': details['poster'],
                        'rating': details['rating'],
                        'year': details['year']
                    })

    hero_movie = selected_movie if selected_movie else (movies_df['title'].iloc[0] if not movies_df.empty else 'Movie')
    backdrop_url = fetch_backdrop(hero_movie)

    movie_titles = movies_df['title'].sort_values().tolist()
    return render_template(
        'index.html',
        movie_titles=movie_titles,
        selected_movie=selected_movie,
        recommendations=recommendations,
        error=error,
        backdrop_url=backdrop_url,
    )


@app.route('/autocomplete')
def autocomplete():
    """Return movie titles matching the query for autocomplete."""
    query = request.args.get('q', '').strip().lower()
    if not query:
        return jsonify([])
    matches = [title for title in movies_df['title'] if query in title.lower()][:10]
    return jsonify(matches)


if __name__ == '__main__':
    app.run(debug=True)

