import React, { useState, useEffect } from 'react'
import axios from "axios";
import SingleContent from '../../Components/SingleContent';
import './style.css';
import CustomPagination from '../../Components/Pagination/CustomPagination';
import { useParams } from 'react-router-dom';
import Grid from '@mui/material/Unstable_Grid2';
import { CircularProgress, FormControl, InputLabel, MenuItem, Select } from '@mui/material';
import { database } from '../../firebase';
import useGenre from '../../hooks/useGenre';
import Genres from '../../Components/Genres';
import { Helmet } from 'react-helmet';
import { useLocation, useHistory } from 'react-router-dom/cjs/react-router-dom.min';

export default function SingleCategory({ scrollTop }) {

  let data = useQuery();
  const values = data.get('values')
  const sort = data.get('sort_by')
  const pageM = data.get('pageM')
  const history = useHistory()

  const [page, setPage] = useState(pageM ? pageM : 1);
  const [content, setContent] = useState([]);
  const [numOfPages, setNumOfPages] = useState();
  const { category, type, name, uid, id } = useParams()
  const [loading, setLoading] = useState(true)
  const [selectedGenres, setSelectedGenres] = useState(values ? JSON.parse(values) : []);
  const genreforURL = useGenre(selectedGenres);
  const [genres, setGenres] = useState([]);
  const [tv, setTv] = useState(false)
  const [paginatedData, setPaginatedData] = useState([])
  const [perPage, setPerPage] = useState(24)
  const [databaseData, setDatabaseData] = useState(false)
  const [sortBy, setSortby] = useState(sort ? sort : "all")

  const setURL = () => {
    if (selectedGenres.length > 0 || page > 1 || sortBy) {
      history.push(`/singlecategory/${category}/${type}/${name}/${uid}/${id}?pageM=${page}&sort_by=${sortBy}&values=${JSON.stringify(selectedGenres).replaceAll('&', ':')}`)
    }
  }

  useEffect(() => {
    if (values === null) {
      setSelectedGenres([])
      setPage(1)
    }
  }, [values])

  useEffect(() => {
    if ((category === 'popular' || category === 'upcoming' || category === 'now_playing' || category === 'top_rated' || category === 'airing_today' || category === 'on_the_air')) {
      fetch();
    } else if (category === 'discover') {
      fetchDiscover()
    } else if (category === 'language') {
      fetchLanguage()
    } else if (category === 'provider') {
      fetchProvider()
    } else if (category === 'watchlist' || category === 'watched' || category === 'favourites' || category === 'watching') {
      fetchData(category)
      setTv(true)
      setDatabaseData(true)
    } else if (category === 'christmas') {
      fetchChristmas()
    } else {
      fetch2()
      setDatabaseData(false)
      setPaginatedData([])
    }
    scrollTop()
  }, [page, genreforURL, sortBy]);

  useEffect(() => {
    !values && setPage(1)
  }, [sortBy])

  useEffect(() => {
    handlePagination()
  }, [content])

  function useQuery() {
    const { search } = useLocation();
    return React.useMemo(() => new URLSearchParams(search), [search]);
  }

  const handlePagination = () => {
    let start = (perPage * (page - 1))
    let end = (start + perPage)
    setPaginatedData(content?.slice(start, end))
  }

  const fetch = async () => {
    try {
      const { data } = await axios.get(
        `https://api.themoviedb.org/3/${type}/${category}?api_key=${process.env.REACT_APP_API_KEY}&page=${page}`
      );
      setContent(data.results);
      setNumOfPages(data.total_pages);
      setLoading(false)
    }
    catch (e) {
      console.log(e)
    }
  };

  const fetch2 = async () => {
    try {
      const { data } = await axios.get(
        `https://api.themoviedb.org/3/${category}/${type}/day?api_key=${process.env.REACT_APP_API_KEY}&page=${page}`
      );
      setContent(data.results);
      setNumOfPages(data.total_pages);
      setLoading(false)
    }
    catch (e) {
      console.log(e)
    }
  }

  const fetchDiscover = async () => {
    try {
      const { data } = await axios.get(
        `https://api.themoviedb.org/3/${category}/${type}?api_key=${process.env.REACT_APP_API_KEY}&page=${page}&with_origin_country=IN&with_genres=${genreforURL}`
      );
      setContent(data.results);
      setNumOfPages(data.total_pages);
      setLoading(false)
    }
    catch (e) {
      console.log(e)
    }
  }

  const fetchChristmas = async () => {
    try {
      const { data } = await axios.get(
        `https://api.themoviedb.org/3/discover/${type}?api_key=${process.env.REACT_APP_API_KEY}&page=${page}&&with_keywords=207317`
      );
      setContent(data.results);
      setNumOfPages(data.total_pages);
      setLoading(false)
    }
    catch (e) {
      console.log(e)
    }
  }

  const fetchProvider = async () => {
    try {
      const { data } = await axios.get(
        `https://api.themoviedb.org/3/discover/${type}?api_key=${process.env.REACT_APP_API_KEY}&page=${page}&with_watch_providers=${id}&watch_region=IN&with_genres=${genreforURL}`
      );
      setContent(data.results);
      setNumOfPages(data.total_pages);
      setLoading(false)
    }
    catch (e) {
      console.log(e)
    }
  };

  const fetchLanguage = async () => {
    try {
      const { data } = await axios.get(
        `https://api.themoviedb.org/3/discover/${type}?api_key=${process.env.REACT_APP_API_KEY}&page=${page}&with_original_language=${id}&watch_region=IN&with_genres=${genreforURL}`
      );
      setContent(data.results);
      setNumOfPages(data.total_pages);
      setLoading(false)
    }
    catch (e) {
      console.log(e)
    }
  };

  const fetchData = async (categoryName) => {
    try {
      database.ref(`/Users/${uid}/${categoryName}`).orderByChild('timestamp').on('value', snapshot => {
        let arr = []
        snapshot?.forEach((snap) => {
          if (sortBy === "all") {
            arr.push({ id: snap.val().id, data: snap.val().data, type: snap.val().type })
          } else {
            snap.val().type === sortBy && arr.push({ id: snap.val().id, data: snap.val().data, type: snap.val().type })
          }
        })
        setContent(arr.reverse())
        setNumOfPages(Math.ceil(arr?.length / perPage));
        setLoading(false)
      })
    }
    catch (e) {
      console.log(e)
    }
  }

  return (
    <>
      <Helmet>
        <title>Siyacine{name ? ` - ${name}` : ''}</title>
      </Helmet>
      {!loading ? <div className='singlecategory'>
        {(category === 'discover' || category === 'provider' || category === "language") && <Genres
          type={type}
          selectedGenres={selectedGenres}
          setSelectedGenres={setSelectedGenres}
          genres={genres}
          setGenres={setGenres}
          setPage={setPage}
        />}
        {databaseData && <div className='sortByContainer'>
          <FormControl variant="standard" color="warning" sx={{ m: 1, minWidth: 80 }} size="small">
            <InputLabel id="demo-simple-select-label">Filter</InputLabel>
            <Select
              labelId="demo-simple-select-label"
              id="demo-simple-select"
              value={sortBy}
              onChange={(e) => setSortby(e.target.value)}
            >
              <MenuItem value={"all"}>All</MenuItem>
              <MenuItem value={"movie"}>Movie</MenuItem>
              <MenuItem value={"tv"}>TV</MenuItem>
            </Select>
          </FormControl>
        </div>}
        <Grid container spacing={{ xs: 1, md: 1 }} columns={{ xs: 6, sm: 12, md: 24 }}>
          {databaseData ?
            <>
              {paginatedData?.map((data, index) => {
                return uid !== '$$' ? <SingleContent setURL={setURL} data={data.data} id={data.id} key={data.id} type={data.type} showIcon={tv} index={index} /> : <SingleContent setURL={setURL} data={data} key={data.id} id={data.id} type={type} showIcon={tv} index={index} />
              })}
            </>
            :
            <>
              {content?.map((data, index) => {
                return uid !== '$$' ? <SingleContent setURL={setURL} data={data.data} id={data.id} key={data.id} type={data.type} showIcon={tv} index={index} /> : <SingleContent setURL={setURL} data={data} key={data.id} id={data.id} type={type} showIcon={tv} index={index} />
              })}
            </>
          }
        </Grid>
        {numOfPages > 1 && (
          <CustomPagination setPage={setPage} page={page} numOfPages={numOfPages} />
        )}
      </div> : <div className="loading">
        <CircularProgress color='warning' />
      </div>}
    </>
  )
}
