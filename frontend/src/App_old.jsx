import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Container,
  Typography,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  CardMedia,
  IconButton,
  Rating,
  AppBar,
  Toolbar,
  Box,
  Chip,
  Paper,
  Divider,
  Fade,
  Zoom
} from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import SearchIcon from '@mui/icons-material/Search';
import MovieIcon from '@mui/icons-material/Movie';
import StarIcon from '@mui/icons-material/Star';

function App() {
  const [movies, setMovies] = useState([]);
  const [allMovies, setAllMovies] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState([]);
  const [showFavorites, setShowFavorites] = useState(false);
  const [featuredMovie, setFeaturedMovie] = useState(null);

  useEffect(() => {
    fetchMovies();
  }, []);

  useEffect(() => {
    if (allMovies.length > 0) {
      setFeaturedMovie(allMovies[Math.floor(Math.random() * allMovies.length)]);
    }
  }, [allMovies]);

  const fetchMovies = async () => {
    try {
      const response = await axios.get('http://localhost:5000/movies');
      setMovies(response.data);
      setAllMovies(response.data);
    } catch (error) {
      console.error('Error fetching movies:', error);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setMovies(allMovies);
      return;
    }
    try {
      const response = await axios.get(`http://localhost:5000/search?q=${searchQuery}`);
      setMovies(response.data);
    } catch (error) {
      console.error('Error searching movies:', error);
    }
  };

  const handleRecommend = async (movieId) => {
    try {
      const response = await axios.get(`http://localhost:5000/recommend/${movieId}`);
      setMovies(response.data);
    } catch (error) {
      console.error('Error recommending movies:', error);
    }
  };

  const handleFavorite = async (movieId) => {
    try {
      await axios.post('http://localhost:5000/favorite', { movie_id: movieId });
      setFavorites(prev => prev.includes(movieId) ? prev.filter(id => id !== movieId) : [...prev, movieId]);
    } catch (error) {
      console.error('Error adding to favorites:', error);
    }
  };

  const handleRate = async (movieId, rating) => {
    try {
      await axios.post('http://localhost:5000/rate', { movie_id: movieId, rating });
    } catch (error) {
      console.error('Error rating movie:', error);
    }
  };

  const displayedMovies = showFavorites ? allMovies.filter(movie => favorites.includes(movie.id)) : movies;

  return (
    <Box sx={{ flexGrow: 1, minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
      <AppBar position="static" sx={{ backgroundColor: '#1976d2' }}>
        <Toolbar>
          <MovieIcon sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Movie Recommendation System
          </Typography>
          <Button
            color="inherit"
            onClick={() => setShowFavorites(!showFavorites)}
            startIcon={<FavoriteIcon />}
          >
            {showFavorites ? 'All Movies' : 'Favorites'}
          </Button>
        </Toolbar>
      </AppBar>

      {featuredMovie && !showFavorites && (
        <Fade in={true} timeout={1000}>
          <Paper
            elevation={3}
            sx={{
              m: 2,
              p: 3,
              background: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.7)), url(${featuredMovie.poster_url})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              color: 'white',
              minHeight: '300px',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <Box>
              <Typography variant="h3" gutterBottom>
                Featured: {featuredMovie.title}
              </Typography>
              <Typography variant="h6" sx={{ mb: 2 }}>
                {featuredMovie.genre}
              </Typography>
              <Typography variant="body1" sx={{ maxWidth: '600px' }}>
                {featuredMovie.overview}
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Rating value={featuredMovie.rating || 0} readOnly />
                <IconButton
                  onClick={() => handleFavorite(featuredMovie.id)}
                  sx={{ color: 'white', ml: 2 }}
                >
                  {favorites.includes(featuredMovie.id) ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                </IconButton>
              </Box>
            </Box>
          </Paper>
        </Fade>
      )}

      <Container maxWidth="lg" sx={{ mt: 4 }}>
        {!showFavorites && (
          <Box sx={{ mb: 4, display: 'flex', gap: 2, alignItems: 'center' }}>
            <TextField
              label="Search Movies"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              fullWidth
              variant="outlined"
              sx={{ backgroundColor: 'white' }}
            />
            <Button
              variant="contained"
              onClick={handleSearch}
              startIcon={<SearchIcon />}
              size="large"
            >
              Search
            </Button>
          </Box>
        )}

        <Typography variant="h4" gutterBottom sx={{ color: '#1976d2' }}>
          {showFavorites ? 'Your Favorite Movies' : 'Movie Collection'}
        </Typography>

        <Grid container spacing={3}>
          {displayedMovies.map((movie, index) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={movie.id}>
              <Zoom in={true} style={{ transitionDelay: `${index * 100}ms` }}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'transform 0.3s',
                    '&:hover': {
                      transform: 'scale(1.05)',
                      boxShadow: 6
                    }
                  }}
                >
                  <CardMedia
                    component="img"
                    height="300"
                    image={movie.poster_url || 'https://via.placeholder.com/300x450?text=No+Image'}
                    alt={movie.title}
                    sx={{ objectFit: 'cover' }}
                  />
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" gutterBottom noWrap>
                      {movie.title}
                    </Typography>
                    <Chip label={movie.genre} color="primary" size="small" sx={{ mb: 1 }} />
                    <Typography variant="body2" color="textSecondary" sx={{ mb: 2, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>
                      {movie.overview}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <StarIcon sx={{ mr: 1, color: '#ffd700' }} />
                      <Rating
                        name={`rating-${movie.id}`}
                        value={movie.rating || 0}
                        onChange={(event, newValue) => handleRate(movie.id, newValue)}
                        size="small"
                      />
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <IconButton onClick={() => handleFavorite(movie.id)} color="error">
                        {favorites.includes(movie.id) ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                      </IconButton>
                      <Button size="small" onClick={() => handleRecommend(movie.id)} variant="outlined">
                        Similar
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Zoom>
            </Grid>
          ))}
        </Grid>

        {displayedMovies.length === 0 && (
          <Box sx={{ textAlign: 'center', mt: 4 }}>
            <Typography variant="h6" color="textSecondary">
              {showFavorites ? 'No favorite movies yet. Add some!' : 'No movies found.'}
            </Typography>
          </Box>
        )}
      </Container>
    </Box>
  );
}

export default App;