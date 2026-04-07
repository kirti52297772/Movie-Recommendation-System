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
  Zoom,
  ThemeProvider,
  InputBase,
  alpha
} from '@mui/material';
import { createTheme } from '@mui/material/styles';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import SearchIcon from '@mui/icons-material/Search';
import MovieIcon from '@mui/icons-material/Movie';
import StarIcon from '@mui/icons-material/Star';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#e50914',
    },
    background: {
      default: '#141414',
      paper: '#1f1f1f',
    },
  },
  typography: {
    h4: {
      fontWeight: 700,
    },
  },
});

function App() {
  const [movies, setMovies] = useState([]);
  const [allMovies, setAllMovies] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState([]);
  const [showFavorites, setShowFavorites] = useState(false);
  const [featuredMovie, setFeaturedMovie] = useState(null);
  const [mode, setMode] = useState('browse'); // 'browse', 'search', 'recommend', 'favorites'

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
      console.log('Fetching movies from backend...');
      const response = await axios.get('http://localhost:5000/movies');
      console.log('Fetched movies:', response.data.length);
      console.log('Sample movies by genre:', response.data.slice(0, 5).map(m => `${m.title} (${m.genre})`));
      setMovies(response.data);
      setAllMovies(response.data);
      setMode('browse');
    } catch (error) {
      console.error('Error fetching movies:', error);
      console.error('Error details:', error.response || error.message);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setMovies(allMovies);
      setMode('browse');
      return;
    }
    try {
      const response = await axios.get(`http://localhost:5000/search?q=${searchQuery}`);
      setMovies(response.data);
      setMode('search');
    } catch (error) {
      console.error('Error searching movies:', error);
    }
  };

  const handleRecommend = async (movieId) => {
    try {
      const response = await axios.get(`http://localhost:5000/recommend/${movieId}`);
      setMovies(response.data);
      setMode('recommend');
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

  const groupMoviesByGenre = (movies) => {
    const genres = {};
    movies.forEach((movie) => {
      if (!genres[movie.genre]) {
        genres[movie.genre] = [];
      }
      genres[movie.genre].push(movie);
    });
    return genres;
  };

  const placeholderImage = (title) =>
    `https://via.placeholder.com/300x450?text=${encodeURIComponent(title)}`;

  const getPosterUrl = (movie) =>
    movie.poster_url?.trim() || placeholderImage(movie.title);

  const handleImageError = (event, movie) => {
    event.target.src = placeholderImage(movie.title);
  };

  const handleToggleFavorites = () => {
    setShowFavorites(!showFavorites);
    setMode(showFavorites ? 'browse' : 'favorites');
  };

  const displayedMovies = showFavorites ? allMovies.filter(movie => favorites.includes(movie.id)) : movies;
  const genreGroups = groupMoviesByGenre(displayedMovies);

  const MovieRow = ({ title, movies }) => (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h5" sx={{ mb: 2, color: 'white', fontWeight: 'bold' }}>
        {title}
      </Typography>
      <Box
        sx={{
          display: 'flex',
          overflowX: 'auto',
          gap: 2,
          pb: 2,
          '&::-webkit-scrollbar': {
            height: '8px',
          },
          '&::-webkit-scrollbar-track': {
            backgroundColor: '#333',
          },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#555',
            borderRadius: '4px',
          },
        }}
      >
        {movies.map((movie, index) => (
          <Zoom in={true} style={{ transitionDelay: `${index * 50}ms` }} key={movie.id}>
            <Card
              sx={{
                minWidth: 200,
                height: 300,
                position: 'relative',
                cursor: 'pointer',
                transition: 'transform 0.3s',
                '&:hover': {
                  transform: 'scale(1.05)',
                  '& .overlay': {
                    opacity: 1,
                  },
                },
              }}
            >
              <CardMedia
                component="img"
                height="100%"
                image={getPosterUrl(movie)}
                alt={movie.title}
                onError={(e) => handleImageError(e, movie)}
                sx={{ objectFit: 'cover', backgroundColor: '#333' }}
              />
              <Box
                className="overlay"
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor: 'rgba(0,0,0,0.7)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  opacity: 0,
                  transition: 'opacity 0.3s',
                  p: 2,
                }}
              >
                <Typography variant="h6" sx={{ color: 'white', textAlign: 'center', mb: 1 }}>
                  {movie.title}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                  <IconButton onClick={() => handleFavorite(movie.id)} sx={{ color: 'white' }}>
                    {favorites.includes(movie.id) ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                  </IconButton>
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<PlayArrowIcon />}
                    onClick={() => handleRecommend(movie.id)}
                  >
                    Similar
                  </Button>
                </Box>
                <Rating
                  value={movie.rating || 0}
                  onChange={(event, newValue) => handleRate(movie.id, newValue)}
                  size="small"
                  sx={{ color: '#ffd700' }}
                />
              </Box>
            </Card>
          </Zoom>
        ))}
      </Box>
    </Box>
  );

  return (
    <ThemeProvider theme={darkTheme}>
      <Box sx={{ minHeight: '100vh', backgroundColor: 'background.default' }}>
        <AppBar position="fixed" sx={{ backgroundColor: 'rgba(20,20,20,0.9)', backdropFilter: 'blur(10px)' }}>
          <Toolbar>
            <MovieIcon sx={{ mr: 2, color: '#e50914' }} />
            <Typography variant="h6" component="div" sx={{ flexGrow: 1, color: 'white' }}>
              MovieStream
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box
                sx={{
                  position: 'relative',
                  borderRadius: 1,
                  backgroundColor: alpha('#fff', 0.15),
                  '&:hover': {
                    backgroundColor: alpha('#fff', 0.25),
                  },
                  width: '300px',
                }}
              >
                <Box
                  sx={{
                    padding: '0 16px',
                    height: '100%',
                    position: 'absolute',
                    pointerEvents: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <SearchIcon />
                </Box>
                <InputBase
                  placeholder="Search movies..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleSearch();
                    }
                  }}
                  sx={{
                    color: 'inherit',
                    '& .MuiInputBase-input': {
                      padding: '8px 8px 8px 0',
                      paddingLeft: `calc(1em + 32px)`,
                      width: '100%',
                    },
                  }}
                />
              </Box>
              <Button
                color="inherit"
                onClick={handleSearch}
                variant="outlined"
                sx={{ borderColor: 'white', color: 'white' }}
              >
                Search
              </Button>
              <Button
                color="inherit"
                onClick={handleToggleFavorites}
                startIcon={<FavoriteIcon />}
              >
                {showFavorites ? 'All Movies' : 'Favorites'}
              </Button>
            </Box>
          </Toolbar>
        </AppBar>

        <Box sx={{ pt: 8 }}>
          {featuredMovie && mode === 'browse' && (
            <Fade in={true} timeout={1000}>
              <Box
                sx={{
                  position: 'relative',
                  height: '40vh',
                  display: 'flex',
                  alignItems: 'center',
                  color: 'white',
                  mb: 4,
                  overflow: 'hidden',
                }}
              >
                <Box
                  component="img"
                  src={getPosterUrl(featuredMovie)}
                  alt={featuredMovie.title}
                  onError={(e) => handleImageError(e, featuredMovie)}
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    zIndex: 0,
                  }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    background: 'linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.8))',
                    zIndex: 1,
                  }}
                />
                <Container maxWidth="md" sx={{ position: 'relative', zIndex: 2 }}>
                  <Typography variant="h2" gutterBottom sx={{ fontWeight: 'bold' }}>
                    {featuredMovie.title}
                  </Typography>
                  <Typography variant="h5" sx={{ mb: 2 }}>
                    {featuredMovie.genre}
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 3, maxWidth: '600px' }}>
                    {featuredMovie.overview}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                    <Button
                      variant="contained"
                      size="large"
                      startIcon={<PlayArrowIcon />}
                      sx={{ backgroundColor: '#e50914', '&:hover': { backgroundColor: '#f40612' } }}
                    >
                      Watch Now
                    </Button>
                    <IconButton onClick={() => handleFavorite(featuredMovie.id)} sx={{ color: 'white' }}>
                      {favorites.includes(featuredMovie.id) ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                    </IconButton>
                    <Rating
                      value={featuredMovie.rating || 0}
                      onChange={(event, newValue) => handleRate(featuredMovie.id, newValue)}
                      sx={{ color: '#ffd700' }}
                    />
                  </Box>
                </Container>
              </Box>
            </Fade>
          )}

          <Container maxWidth="xl">
            {mode === 'favorites' ? (
              <MovieRow title="Your Favorites" movies={displayedMovies} />
            ) : mode === 'search' ? (
              <MovieRow title="Search Results" movies={movies} />
            ) : mode === 'recommend' ? (
              <MovieRow title="Recommended Movies" movies={movies} />
            ) : (
              <>
                <MovieRow title="Trending Now" movies={movies.slice(0, 10)} />
                {Object.entries(genreGroups).map(([genre, genreMovies]) => {
                  const trendingIds = new Set(movies.slice(0, 10).map(m => m.id));
                  const seenIds = new Set();
                  const uniqueMovies = genreMovies.filter(m => {
                    if (trendingIds.has(m.id) || seenIds.has(m.id)) return false;
                    seenIds.add(m.id);
                    return true;
                  });
                  return uniqueMovies.length > 0 ? <MovieRow key={genre} title={genre} movies={uniqueMovies} /> : null;
                })}
              </>
            )}
          </Container>
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default App;