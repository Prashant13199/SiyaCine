import './style.css';
import { RecommendContext } from '../../Services/RecommendContext';
import { useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { Button, CircularProgress } from '@mui/material';
import ReactPlayer from 'react-player';
import { useHistory } from 'react-router-dom';
import { auth, database } from '../../firebase';


export default function Header() {

  const { nowPlayingData } = useContext(RecommendContext);

  const history = useHistory()

  const [image, setImage] = useState('')
  const [poster, setPoster] = useState('')
  const [logo, setLogo] = useState('')
  const [video, setVideo] = useState('')
  const [showImage, setShowImage] = useState(true)
  const [watchlist, setWatchlist] = useState(false)
  const [data, setData] = useState([])

  const fetchDetails = async () => {
    try {
      const { data } = await axios.get(
        `https://api.themoviedb.org/3/movie/${nowPlayingData?.id}?api_key=${process.env.REACT_APP_API_KEY}&language=en-US`
      );
      setImage(data?.backdrop_path);
      setPoster(data?.poster_path)
      setData(data);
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

  const fetchVideo = async () => {
    try {
      const { data } = await axios.get(
        `https://api.themoviedb.org/3/${'movie'}/${nowPlayingData?.id}/videos?api_key=${process.env.REACT_APP_API_KEY}&language=en-US`
      );
      const vid = data?.results?.reverse().filter((data) => data?.type === 'Trailer')
      setVideo(vid[0].key)
    }
    catch (e) {
      console.log(e)
    }
  };

  const fetchWatchList = () => {
    database.ref(`/Users/${auth?.currentUser?.uid}/watchlist/${nowPlayingData?.id}`).once('value', snapshot => {
      if (snapshot.val()) {
        setWatchlist(true)
      } else {
        setWatchlist(false)
      }
    })
  }

  useEffect(() => {
    fetchDetails()
    fetchLogo()
    fetchVideo()
    fetchWatchList()
  }, [nowPlayingData?.id])

  useEffect(() => {
    setTimeout(() => {
      setShowImage(false)
    }, 3000);
  }, [])

  const handleWatchlist = () => {
    if (!watchlist) {
      database.ref(`/Users/${auth?.currentUser?.uid}/watchlist/${nowPlayingData?.id}`).set({
        id: nowPlayingData?.id, data: data, type: "movie", timestamp: Date.now()
      }).then(() => {
        setWatchlist(true)
      }).catch((e) => console.log(e))
    } else {
      database.ref(`/Users/${auth?.currentUser?.uid}/watchlist/${nowPlayingData?.id}`).remove().then(() => {
        setWatchlist(false)
      }).catch((e) => console.log(e))
    }
  }

  return (
    <>
      <div className='header pc'>
        {showImage ?
          <>
            {image &&
              <img src={`https://image.tmdb.org/t/p/original/${image}`} className='header_image' />}
          </> :
          <ReactPlayer url={`https://www.youtube.com/watch?v=${video}`} width={'100%'} height={'100%'} playing={true} controls={false} muted={true} onEnded={() => setShowImage(true)} onError={() => setShowImage(true)} />}
        <div className='header_logo_box'>
          {image && logo &&
            <img src={`https://image.tmdb.org/t/p/original/${logo}`} className="header_logo" />
          }
          {image && <div className='header_actions'>
            <Button size='large' onClick={handleWatchlist} className='header_actions_btn' variant='contained' color='warning'>{watchlist ? "In Watchlist" : "Add to Watchlist"}</Button>
            <Button size='large' className='header_actions_btn' variant='contained' color='warning' onClick={() => history.push(`/singlecontent/${nowPlayingData?.id}/movie/${nowPlayingData?.name || nowPlayingData?.title}`)}>More Info</Button>
          </div>}
        </div>
        {!image && <div className="loading">
          <CircularProgress color='warning' />
        </div>}
      </div>
      <div className='header_poster_container mobile'>
        <img src={`https://image.tmdb.org/t/p/original/${poster}`} className='header_poster' />
        <div className='header_actions_mobile'>
          <Button size='large' onClick={handleWatchlist} className='header_actions_btn_mobile' variant='contained' color='warning'>{watchlist ? "Added to Watchlist" : "Add to Watchlist"}</Button>
          <Button size='large' className='header_actions_btn_mobile' variant='contained' color='warning' onClick={() => history.push(`/singlecontent/${nowPlayingData?.id}/movie/${nowPlayingData?.name || nowPlayingData?.title}`)}>More Info</Button>
        </div>
      </div>
    </>
  )
}
