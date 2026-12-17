import React, { useEffect } from 'react'
import axios from "axios";
import './style.css'
import Chip from '@mui/material/Chip';

export default function Genres({
  selectedGenres,
  setSelectedGenres,
  genres,
  setGenres,
  type,
  setPage,
}) {

  useEffect(() => {
    fetchGenres();
    return () => {
      setGenres({});
    };
  }, [type]);

  const handleAdd = (genre) => {
    selectedGenres?.length > 0 ? setSelectedGenres([...selectedGenres, genre]) : setSelectedGenres([genre]);
    setPage(1);
  };

  const handleRemove = (genre) => {
    setSelectedGenres(selectedGenres.filter((selected) => selected.id !== genre.id));
    setPage(1);
  };

  const fetchGenres = async () => {
    try {
      const { data } = await axios.get(
        `https://api.themoviedb.org/3/genre/${type}/list?api_key=${process.env.REACT_APP_API_KEY}&language=en-US`
      );
      setGenres(data.genres);
    }
    catch (e) {
      console.log(e)
    }
  };

  return (
    <div className='genres_list'>
      {genres?.length > 0 && genres?.map((genre) => (
        <React.Fragment key={genre.id}>
          {selectedGenres?.length > 0 && selectedGenres.map((gen) => gen.id).includes(genre.id) ? <Chip
            style={{ margin: 2, padding: 4 }}
            label={genre.name.replace(':', '&')}
            key={genre.id}
            clickable
            size="small"
            color={'primary'}
            onDelete={() => handleRemove(genre)}
            onClick={() => handleRemove(genre)}
          />
            :
            <Chip
              style={{ margin: 2, padding: 4 }}
              label={genre.name.replace(':', '&')}
              key={genre.id}
              clickable
              size="small"
              color={'warning'}
              onClick={() => handleAdd(genre)}
            />
          }
        </React.Fragment>
      ))}
    </div>
  )
}
