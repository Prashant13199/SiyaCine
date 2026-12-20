import './style.css';
import { RecommendContext } from '../../Services/RecommendContext';
import { useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { CircularProgress } from '@mui/material';

export default function Header() {

  const { nowPlayingData } = useContext(RecommendContext);

  const [image, setImage] = useState('')
  const [logo, setLogo] = useState('')

  const fetchDetails = async () => {
    try {
      const { data } = await axios.get(
        `https://api.themoviedb.org/3/movie/${nowPlayingData?.id}?api_key=${process.env.REACT_APP_API_KEY}&language=en-US`
      );
      setImage(data?.backdrop_path);
    }
    catch (e) {
      console.log(e)
    }
  };

  const fetchLogo = async () => {
    try {
      const { data } = await axios.get(
        `https://api.themoviedb.org/3/movie/${nowPlayingData?.id}/images?api_key=${process.env.REACT_APP_API_KEY}&include_image_language=en`
      );
      setLogo(data.logos[0]?.file_path)
    }
    catch (e) {
      console.log(e)
    }
  }

  useEffect(() => {
    fetchDetails()
    fetchLogo()
  }, [nowPlayingData?.id])

  return (
    <Link to={`/singlecontent/${nowPlayingData?.id}/movie/${nowPlayingData?.name || nowPlayingData?.title}`} style={{ textDecoration: 'none' }}>
      <div className='header'>
        {image && <img src={`https://image.tmdb.org/t/p/original/${image}`} className='header_image' />}
        {image && logo && <div className='header_logo_box'>
          <img src={`https://image.tmdb.org/t/p/original/${logo}`} className="header_logo" />
        </div>}
        {!image && <div className="loading">
          <CircularProgress color='warning' />
        </div>}
      </div>
    </Link>
  )
}
