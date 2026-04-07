from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import os

app = Flask(__name__)
CORS(app)

# Load dataset
dataset_path = os.path.join(os.path.dirname(__file__), '..', 'dataset', 'movies.csv')
print(f"Loading dataset from: {dataset_path}")
movies_df = pd.read_csv(dataset_path, on_bad_lines='skip', engine='python')
for col in ['title', 'genre', 'overview', 'poster_url']:
    if col in movies_df.columns:
        movies_df[col] = movies_df[col].astype(str).str.strip()
movies_df['overview'] = movies_df['overview'].fillna('')
print(f"Loaded {len(movies_df)} movies from CSV")

# Preprocess data for recommendations
tfidf = TfidfVectorizer(stop_words='english')
tfidf_matrix = tfidf.fit_transform(movies_df['overview'].fillna(''))
cosine_sim = cosine_similarity(tfidf_matrix, tfidf_matrix)

# In-memory storage for ratings and favorites (for simplicity)
ratings = {}
favorites = set()

@app.route('/movies', methods=['GET'])
def get_movies():
    """Get all movies"""
    return jsonify(movies_df.to_dict('records'))

@app.route('/search', methods=['GET'])
def search_movies():
    """Search movies by title, genre, or overview"""
    query = request.args.get('q', '').lower().strip()
    if not query:
        return jsonify(movies_df.to_dict('records'))
    
    # Search in title, genre, or overview
    mask = (
        movies_df['title'].str.lower().str.contains(query, na=False) |
        movies_df['genre'].str.lower().str.contains(query, na=False) |
        movies_df['overview'].str.lower().str.contains(query, na=False)
    )
    filtered = movies_df[mask]
    return jsonify(filtered.to_dict('records'))

@app.route('/recommend/<int:movie_id>', methods=['GET'])
def recommend_movies(movie_id):
    """Recommend similar movies based on cosine similarity"""
    if movie_id not in movies_df['id'].values:
        return jsonify({'error': 'Movie not found'}), 404
    
    idx = movies_df[movies_df['id'] == movie_id].index[0]
    sim_scores = list(enumerate(cosine_sim[idx]))
    sim_scores = sorted(sim_scores, key=lambda x: x[1], reverse=True)
    sim_scores = sim_scores[1:6]  # Top 5 similar
    movie_indices = [i[0] for i in sim_scores]
    recommended = movies_df.iloc[movie_indices]
    return jsonify(recommended.to_dict('records'))

@app.route('/rate', methods=['POST'])
def rate_movie():
    """Rate a movie"""
    data = request.get_json()
    movie_id = data.get('movie_id')
    rating = data.get('rating')
    if movie_id and rating is not None:
        ratings[movie_id] = rating
        return jsonify({'message': 'Rating saved'})
    return jsonify({'error': 'Invalid data'}), 400

@app.route('/favorite', methods=['POST'])
def add_favorite():
    """Add movie to favorites"""
    data = request.get_json()
    movie_id = data.get('movie_id')
    if movie_id:
        favorites.add(movie_id)
        return jsonify({'message': 'Added to favorites'})
    return jsonify({'error': 'Invalid data'}), 400

@app.route('/favorites', methods=['GET'])
def get_favorites():
    """Get favorite movies"""
    fav_movies = movies_df[movies_df['id'].isin(favorites)]
    return jsonify(fav_movies.to_dict('records'))

if __name__ == '__main__':
    app.run(debug=True)