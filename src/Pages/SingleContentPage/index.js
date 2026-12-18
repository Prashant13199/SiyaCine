import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import './style.css';
import axios from "axios";
import SingleContentScroll from '../../Components/SingleContentScroll';
import Button from '@mui/material/Button';
import { CircularProgress, IconButton, TextField } from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import AddIcon from '@mui/icons-material/Add';
import DoneIcon from '@mui/icons-material/Done';
import { auth, database } from '../../firebase';
import Tooltip from '@mui/material/Tooltip';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import PlayCircleFilledWhiteIcon from '@mui/icons-material/PlayCircleFilledWhite';
import { Link } from 'react-router-dom';
import { Dropdown, Modal } from 'react-bootstrap';
import CloseIcon from '@mui/icons-material/Close';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import StarIcon from '@mui/icons-material/Star';
import Review from '../../Components/review';
import { useTheme } from '@mui/material';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import DeleteIcon from '@mui/icons-material/Delete';
import { FavoriteOutlined } from '@mui/icons-material';
import Seasons from '../../Containers/Seasons';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import { Helmet } from 'react-helmet';
import { RWebShare } from "react-web-share";
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined';
import { getCurrentDate, timeConvert } from '../../Services/time';
import Trailers from '../../Containers/Trailers/Trailers';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import useFetchPremium from '../../hooks/useFetchPremium';
import { getTimeLeft, getUsername, makeid } from '../../Services/utlitities';
import useFetchUsers from '../../hooks/useFetchUsers';
import ShareUser from '../../Components/ShareUser';
import TimelineIcon from '@mui/icons-material/Timeline';
import { useLayoutEffect } from 'react';
import PostAddIcon from '@mui/icons-material/PostAdd';

export default function SingleContentPage({ scrollTop }) {

  const { id, type } = useParams()
  const username = getUsername(auth?.currentUser?.uid)
  const [data, setData] = useState([])
  const [caption, setCaption] = useState('')
  const [watchprovider, setWatchProvider] = useState({})
  const [credit, setCredit] = useState([])
  const [director, setDirector] = useState([])
  const [video, setVideo] = useState([]);
  const [favourite, setFavourite] = useState(false)
  const [watchlist, setWatchlist] = useState(false)
  const [watched, setWatched] = useState(false)
  const [watching, setWatching] = useState(false)
  const [recommendations, setRecommendations] = useState([])
  const [similar, setSimilar] = useState([])
  const [reviews, setReviews] = useState([])
  const [reviews2, setReviews2] = useState([])
  const [server, setServer] = useState(1)
  const [show2, setShow2] = useState(false);
  const [showReadMore, setShowReadMore] = useState(false);
  const [message, setMessage] = useState('')
  const [show3, setShow3] = useState(false);
  const [show4, setShow4] = useState(false);
  const [show5, setShow5] = useState(false);
  const theme = useTheme()
  const [snackBar, setSnackBar] = useState(false)
  const [review, setReview] = useState('')
  const [loading, setLoading] = useState(true)
  const [tracking, setTracking] = useState([])
  const [backdrop, setBackdrop] = useState('')
  const [currentTime, setCurrentTime] = useState(0)
  const [currentTimeFormat, setCurrentTimeFormat] = useState("0h0m")
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const [seasonNumber, setSeasonNumber] = useState(1)
  const [episodeNumber, setEpisodeNumber] = useState(1)

  const handleCloseReadMore = () => setShowReadMore(false);
  const handleShowReadMore = () => setShowReadMore(true);
  const handleClose2 = () => setShow2(false);
  const handleShow2 = () => setShow2(true);
  const handleClose3 = () => setShow3(false);
  const handleShow3 = () => setShow3(true);
  const handleClose4 = () => {
    setShow4(false)
    updateProgress(progress, duration, true)
  }
  const handleShow4 = () => {
    setShow4(true)
    handleWatching2()
  }
  const handleClose5 = () => setShow5(false);
  const handleShow5 = () => setShow5(true);

  const updateProgress = (progress, duration, update) => {
    if (progress && duration) {
      database.ref(`/Users/${auth?.currentUser?.uid}/watching/${id}`).update({
        currentTime: progress,
        timestamp: Date.now(),
        id: id,
        duration: duration,
        server: server
      }).then(() => {
        update && setCurrentTime(progress)
      }).catch((e) => console.log(e))
    }
  }

  const premium = useFetchPremium(auth?.currentUser?.uid)
  const users = useFetchUsers()

  const addBackdrop = () => {
    setBackdrop(window.innerWidth > 900 ? data?.backdrop_path : '')
  }

  useEffect(() => {
    addBackdrop()
    window.addEventListener('resize', addBackdrop)
  }, [data])

  useEffect(() => {
    const fetchProgress = (event) => {
      const { data } = event?.data;
      if (data?.currentTime && data?.duration) {
        setProgress(data?.currentTime);
        setDuration(data?.duration);
        setCurrentTimeFormat(`${getTimeLeft(data?.duration - data?.currentTime)} Left`)
        if (data?.event === "pause") {
          updateProgress(data?.currentTime, data?.duration, false)
        }
      }

    }
    window.addEventListener("message", fetchProgress);
    window.addEventListener("beforeunload", updateProgress(progress, duration, false))
    window.addEventListener("blur", updateProgress(progress, duration, false))
    return () => {
      window.removeEventListener("message", fetchProgress);
      window.removeEventListener("beforeunload", updateProgress)
      window.removeEventListener("blur", updateProgress)
    }
  }, [])

  useLayoutEffect(() => {
    scrollTop();
    setLoading(true);
    fetchProvider();
    fetchDetails();
    fetchCredit();
    addBackdrop();
    fetchVideo();
    fetchRecommendation();
    fetchSimilar();
    fetchReviews();
  }, [id, type, auth?.currentUser?.uid])

  useEffect(() => {
    database.ref(`/Users/${auth?.currentUser?.uid}/favourites/${id}`).once('value', snapshot => {
      if (snapshot.val()?.id == id) {
        setFavourite(true)
      } else {
        setFavourite(false)
      }
    })
    database.ref(`/Users/${auth?.currentUser?.uid}/tracking/${id}`).once('value', snapshot => {
      if (snapshot.val()?.id == id) {
        setTracking(true)
      } else {
        setTracking(false)
      }
    })
    database.ref(`/Users/${auth?.currentUser?.uid}/watchlist/${id}`).once('value', snapshot => {
      if (snapshot.val()?.id == id) {
        setWatchlist(true)
      } else {
        setWatchlist(false)
      }
    })
    database.ref(`/Users/${auth?.currentUser?.uid}/watched/${id}`).once('value', snapshot => {
      if (snapshot.val()?.id == id) {
        setWatched(true)
      } else {
        setWatched(false)
      }
    })
    database.ref(`/Users/${auth?.currentUser?.uid}/watching/${id}`).once('value', snapshot => {
      if (snapshot.val()?.id == id) {
        setWatching(true)
        if (snapshot.val()?.currentTime && snapshot.val()?.duration) {
          setDuration(snapshot.val()?.duration)
          setCurrentTime(snapshot.val()?.currentTime)
          setCurrentTimeFormat(`${getTimeLeft(snapshot.val()?.duration - snapshot.val()?.currentTime)} Left`)
          setServer(snapshot.val()?.server ?? 1)
        }
        if (snapshot.val()?.season && snapshot.val()?.episode) {
          setSeasonNumber(snapshot.val()?.season)
          setEpisodeNumber(snapshot.val()?.episode)
        }
      } else {
        setWatching(false)
        setSeasonNumber(1)
        setEpisodeNumber(1)
      }
    })
    database.ref(`/Reviews/${id}`).orderByChild('timestamp').once('value', snapshot => {
      let data = []
      snapshot.forEach((snap) => {
        data.push(snap.val())
      })
      setReviews2(data.reverse())
    })
  }, [id, auth?.currentUser?.uid])

  const fetchDetails = async () => {
    try {
      const { data } = await axios.get(
        `https://api.themoviedb.org/3/${type}/${id}?api_key=${process.env.REACT_APP_API_KEY}&language=en-US`
      );
      setData(data);
      setLoading(false);
    }
    catch (e) {
      console.log(e)
    }
  };

  const fetchProvider = async () => {
    try {
      const { data } = await axios.get(
        `https://api.themoviedb.org/3/${type}/${id}/watch/providers?api_key=${process.env.REACT_APP_API_KEY}&language=en-US`
      );
      if (data.results?.IN?.flatrate) {
        setWatchProvider({ path: data.results?.IN?.flatrate[0] ? data.results?.IN?.flatrate[0]?.logo_path : '', link: data.results?.IN ? data.results?.IN?.link : '', name: data.results?.IN?.flatrate[0] ? data.results?.IN?.flatrate[0]?.provider_name : '' });
      }
    }
    catch (e) {
      console.log(e)
    }
  };

  const fetchCredit = async () => {
    try {
      const { data } = await axios.get(
        `https://api.themoviedb.org/3/${type}/${id}/credits?api_key=${process.env.REACT_APP_API_KEY}&language=en-US`
      );
      setCredit(data);
      setDirector(data.crew.filter((cr) => cr.job === 'Director'))
    }
    catch (e) {
      console.log(e)
    }
  };

  const fetchRecommendation = async () => {
    try {
      const data = await axios.get(
        `https://api.themoviedb.org/3/${type}/${id}/recommendations?api_key=${process.env.REACT_APP_API_KEY}&language=en-US&page=1`
      );
      setRecommendations(data?.data?.results);
    }
    catch (e) {
      console.log(e)
    }
  };

  const fetchSimilar = async () => {
    try {
      const data = await axios.get(
        `https://api.themoviedb.org/3/${type}/${id}/similar?api_key=${process.env.REACT_APP_API_KEY}&language=en-US&page=1`
      );
      setSimilar(data?.data?.results);
    }
    catch (e) {
      console.log(e)
    }
  };

  const fetchVideo = async () => {
    try {
      const { data } = await axios.get(
        `https://api.themoviedb.org/3/${type}/${id}/videos?api_key=${process.env.REACT_APP_API_KEY}&language=en-US`
      );
      setVideo(data?.results?.reverse().filter((data) => data?.type === 'Teaser' || data?.type === 'Trailer'))
    }
    catch (e) {
      console.log(e)
    }
  };

  const fetchReviews = async () => {
    try {
      const { data } = await axios.get(
        `https://api.themoviedb.org/3/${type}/${id}/reviews?api_key=${process.env.REACT_APP_API_KEY}&language=en-US`
      );
      setReviews(data.results)
    }
    catch (e) {
      console.log(e)
    }
  };

  const handleFavourite = () => {
    if (!favourite) {
      database.ref(`/Users/${auth?.currentUser?.uid}/favourites/${id}`).set({
        id: id, data: data, type: type, timestamp: Date.now()
      }).then(() => {
        setFavourite(true)
      })
    } else {
      database.ref(`/Users/${auth?.currentUser?.uid}/favourites/${id}`).remove().then(() => {
        setFavourite(false)
      })
    }
  }

  const handleWatchlist = () => {
    if (!watchlist) {
      database.ref(`/Users/${auth?.currentUser?.uid}/watchlist/${id}`).set({
        id: id, data: data, type: type, timestamp: Date.now()
      }).then(() => {
        setWatchlist(true)
        setMessage('Added to watchlist')
        if (watched) {
          database.ref(`/Users/${auth?.currentUser?.uid}/watched/${id}`).remove().then(() => {
            setWatched(false)
          })
        }
        setSnackBar(true)
      }).catch((e) => console.log(e))
    } else {
      database.ref(`/Users/${auth?.currentUser?.uid}/watchlist/${id}`).remove().then(() => {
        setWatchlist(false)
      }).catch((e) => console.log(e))
    }
  }

  const handleWatched = () => {
    if (!watched) {
      database.ref(`/Users/${auth?.currentUser?.uid}/watched/${id}`).set({
        id: id, data: data, type: type, timestamp: Date.now()
      }).then(() => {
        setWatched(true)
        setMessage('Added to watched')
        setSnackBar(true)
        if (watchlist) {
          database.ref(`/Users/${auth?.currentUser?.uid}/watchlist/${id}`).remove().then(() => {
            setWatchlist(false)
          }).catch((e) => console.log(e))
        }
        if (watching) {
          database.ref(`/Users/${auth?.currentUser?.uid}/watching/${id}`).remove().then(() => {
            setWatching(false)
          }).catch((e) => console.log(e))
        }
        if (tracking) {
          database.ref(`/Users/${auth?.currentUser?.uid}/tracking/${id}`).set({
            id: id, data: data, type: type, timestamp: Date.now(), season: seasonNumber, episode: episodeNumber
          }).catch((e) => console.log(e))
        }
      })
    } else {
      database.ref(`/Users/${auth?.currentUser?.uid}/watched/${id}`).remove().then(() => {
        setWatched(false)
      }).catch((e) => console.log(e))
    }
  }

  const handleWatching = () => {
    if (!watching) {
      database.ref(`/Users/${auth?.currentUser?.uid}/watching/${id}`).set({
        id: id, data: data, type: type, timestamp: Date.now()
      }).then(() => {
        setWatching(true)
        setMessage('Added to watching')
        setSnackBar(true)
        if (watched) {
          database.ref(`/Users/${auth?.currentUser?.uid}/watched/${id}`).remove().then(() => {
            setWatched(false)
          }).catch((e) => console.log(e))
        }
      })
    } else {
      database.ref(`/Users/${auth?.currentUser?.uid}/watching/${id}`).remove().then(() => {
        setWatching(false)
        setCurrentTime(0)
      }).catch((e) => console.log(e))
    }
  }

  const handleTracking = () => {
    if (!tracking) {
      database.ref(`/Users/${auth?.currentUser?.uid}/tracking/${id}`).set({
        id: id, data: data, type: type, timestamp: Date.now()
      }).then(() => {
        setTracking(true)
        setMessage('Tracking show')
        setSnackBar(true)
      })
    } else {
      database.ref(`/Users/${auth?.currentUser?.uid}/tracking/${id}`).remove().then(() => {
        setTracking(false)
        setMessage('Removed from tracking')
        setSnackBar(true)
      }).catch((e) => console.log(e))
    }
  }

  const handleWatching2 = () => {
    database.ref(`/Users/${auth?.currentUser?.uid}/watching/${id}`).update({
      id: id, data: data, type: type, timestamp: Date.now()
    }).then(() => {
      setWatching(true)
      if (watched) {
        database.ref(`/Users/${auth?.currentUser?.uid}/watched/${id}`).remove().then(() => {
          setWatched(false)
        })
      }
    })
  }

  const handleAddReview = () => {
    database.ref(`/Reviews/${id}/${auth?.currentUser?.uid}`).update({
      review: review, timestamp: Date.now(), uid: auth?.currentUser?.uid
    }).then(() => {
      setReview('')
      handleClose3()
    }
    ).catch((e) => console.log(e))
  }

  const removeReview = () => {
    database.ref(`/Reviews/${id}/${auth?.currentUser?.uid}`).remove()
      .then(() => { })
      .catch((e) => console.log(e))
  }

  const addFeed = () => {
    const feedid = makeid(10);
    database.ref(`Feeds/${feedid}`).set({
      id: feedid,
      name: username,
      uid: auth?.currentUser?.uid,
      photo: `https://image.tmdb.org/t/p/original/${data.poster_path}`,
      caption: caption,
      timestamp: Date.now(),
      type: type,
      pid: id,
      title: data.name || data.title || data.original_name
    }).then(() => {
      setMessage('Added to feed')
      setCaption('')
      handleClose5()
      setSnackBar(true)
    })
      .catch((e) => console.log(e))
  }

  return (
    <>
      <Helmet>
        <title>Siyacine{data?.name ? ` - ${data?.name}` : '' || data?.title ? ` - ${data?.title}` : '' || data?.original_name ? ` - ${data?.original_name}` : ''}</title>
      </Helmet>
      <Modal size='md' show={show2} onHide={handleClose2} centered>
        <Modal.Body>
          <div className='modal_header'>
            <h2>Suggest To</h2>
            <IconButton onClick={() => handleClose2()}><CloseIcon style={{ color: 'red' }} /></IconButton>
          </div>
          <div style={{ height: '50vh', overflowY: 'auto' }}>
            {users?.map((user, index) => {
              return (
                <ShareUser key={index} user={user} index={index} setMessage={setMessage} setSnackBar={setSnackBar} handleClose2={handleClose2} id={id} data={data} type={type} />
              )
            })}
          </div>
          <RWebShare
            data={{
              url: `https://siyacine.netlify.app/singlecontent/${id}/${type}/${data?.name || data?.title}`,
              title: `${data.name || data.title || data.original_name}`,
              text: `Siyacine: ${data.name || data.title || data.original_name}`,
            }}
          >
            <Button className='share_external_btn' fullWidth color='warning' variant="contained">Share externally</Button>
          </RWebShare>
        </Modal.Body>
      </Modal>
      <Modal show={show3} onHide={handleClose3} centered>
        <Modal.Body>
          <IconButton onClick={() => handleClose3()} style={{ position: 'absolute', top: 0, right: 0 }}><CloseIcon style={{ color: 'red' }} /></IconButton>
          <div style={{ margin: '10px 0px' }}>
            <TextField
              fullWidth
              id="standard-multiline-static"
              label="Add your review"
              multiline
              rows={5}
              variant="standard"
              color='warning'
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder='Start typing here...'
            />
          </div>
          <Button fullWidth color='warning' variant="contained" onClick={() => handleAddReview()}>Submit</Button>
        </Modal.Body>
      </Modal>
      <Modal size='lg' show={showReadMore} onHide={handleCloseReadMore} centered>
        <Modal.Body>
          <div className='modal_header'>
            <h2>Overview</h2>
            <IconButton onClick={() => handleCloseReadMore()} style={{ position: 'absolute', top: 0, right: 0 }}><CloseIcon style={{ color: 'red' }} /></IconButton>
          </div>
          {data?.overview}
        </Modal.Body>
      </Modal>
      <Modal show={show4} onHide={handleClose4} fullscreen>
        <Modal.Body>
          <div className='player_header'>
            <div className='flex'>
              <IconButton tyle={{ backgroundColor: theme.palette.action.disabledBackground }} onClick={() => handleClose4()}><ArrowBackIcon className="back_icon" /></IconButton>
              <div>{data?.name || data?.title || data?.original_name}</div>
            </div>
            <Dropdown>
              <Dropdown.Toggle variant="secondary" size="sm">
                {server === 1 && 'Server 1'}
                {server === 2 && 'Server 2'}
                {server === 3 && 'Server 3'}
                {server === 4 && 'Server 4'}
                {server === 5 && 'Server 5'}
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item style={{ backgroundColor: theme.palette.action.disabledBackground }} className={server === 1 ? 'server_btn_selected' : 'server_btn'} onClick={() => setServer(1)}>Server 1</Dropdown.Item>
                <Dropdown.Item style={{ backgroundColor: theme.palette.action.disabledBackground }} className={server === 2 ? 'server_btn_selected' : 'server_btn'} onClick={() => setServer(2)}>Server 2</Dropdown.Item>
                <Dropdown.Item style={{ backgroundColor: theme.palette.action.disabledBackground }} className={server === 3 ? 'server_btn_selected' : 'server_btn'} onClick={() => setServer(3)}>Server 3</Dropdown.Item>
                <Dropdown.Item style={{ backgroundColor: theme.palette.action.disabledBackground }} className={server === 4 ? 'server_btn_selected' : 'server_btn'} onClick={() => setServer(4)}>Server 4</Dropdown.Item>
                <Dropdown.Item style={{ backgroundColor: theme.palette.action.disabledBackground }} className={server === 5 ? 'server_btn_selected' : 'server_btn'} onClick={() => setServer(5)}>Server 5</Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
          {server === 1 && <iframe allow="encrypted-media" title={data?.name || data?.title || data?.original_name} allowFullScreen style={{ width: "100%", height: window.innerHeight - 125 }} scrolling="no" src={`https://vidcore.net/movie/${id}?autoPlay=true&startAt=${currentTime}&theme=FFA726&sub=en`}></iframe>}
          {server === 2 && <iframe title={data?.name || data?.title || data?.original_name} allowFullScreen scrolling="no" style={{ width: "100%", height: window.innerHeight - 85 }} src={`https://vidsrc.me/embed/movie/${id}`}></iframe>}
          {server === 3 && <iframe title={data?.name || data?.title || data?.original_name} allowFullScreen scrolling="no" style={{ width: "100%", height: window.innerHeight - 85 }} src={`https://www.2embed.cc/embed/${id}`}></iframe>}
          {server === 4 && <iframe title={data?.name || data?.title || data?.original_name} allowFullScreen scrolling="no" style={{ width: "100%", height: window.innerHeight - 85 }} src={`https://vidlink.pro/movie/${id}??player=jw&primaryColor=FFA726&title=false`}></iframe>}
          {server === 5 && <iframe title={data?.name || data?.title || data?.original_name} allowFullScreen style={{ width: "100%", height: window.innerHeight - 125 }} scrolling="no" src={`https://vidcore.org/embed/movie/${id}`}></iframe>}
          <div className='player_bottom'>
            <div></div>
            <div></div>
          </div>
        </Modal.Body>
      </Modal >
      <Modal show={show5} onHide={handleClose5} centered>
        <Modal.Body>
          <IconButton onClick={() => handleClose5()} style={{ position: 'absolute', top: 0, right: 0 }}><CloseIcon style={{ color: 'red' }} /></IconButton>
          <div style={{ margin: '10px 0px' }}>
            <TextField
              fullWidth
              id="standard-multiline-static"
              label="Add your caption"
              multiline
              rows={3}
              variant="standard"
              color='warning'
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder='Start typing here...'
            />
          </div>
          <Button fullWidth color='warning' variant="contained" onClick={() => addFeed()}>Submit</Button>
        </Modal.Body>
      </Modal>
      <Snackbar
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        open={snackBar}
        onClose={() => setSnackBar(false)}
        autoHideDuration={2000}
        action={<IconButton
          size="small"
          aria-label="close"
          color="inherit"
          onClick={() => setSnackBar(false)}
        >
          <CloseIcon fontSize="small" />
        </IconButton>}
      ><Alert onClose={() => {
        setMessage('')
        setSnackBar(false)
      }
      } severity="success" sx={{ width: '100%' }}>
          {message}
        </Alert>
      </Snackbar>
      {!loading ?
        <>
          <div className='singlecontentPage'>
            <div className='singlecontent_responsive' style={{ backgroundImage: backdrop && `url(https://image.tmdb.org/t/p/original/${backdrop})` }}>
              <div className={window?.innerWidth > 900 ? 'profile_backdrop' : ''}>
                <div className={'pic_container'}>
                  <img alt="" src={data.poster_path ? `https://image.tmdb.org/t/p/w342/${data.poster_path}` : "https://moviereelist.com/wp-content/uploads/2019/07/poster-placeholder.jpg"} className='singlecontentposter' />
                  <div className='play_buttons'>
                    {premium && (data?.status === 'Released' || data?.first_air_date < getCurrentDate()) && type === 'movie' &&
                      <Button
                        startIcon={<PlayArrowIcon />}
                        className='play_button'
                        onClick={handleShow4}
                        variant='contained'
                        size='large'
                        style={{
                          background: `linear-gradient(to right, rgb(255, 188, 89) ${(currentTime / duration) * 100}%, transparent ${(currentTime / duration) * 100}%)`
                        }}
                      >
                        {watching ? `Resume ${currentTimeFormat}` : watched ? 'Watch again' : 'Play now'}
                      </Button>}
                  </div>
                </div>
                <div className='details'>
                  <div className='mobile_center'>
                    <h1>{data.name || data.title || data.original_name}</h1>
                    <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                      {(data?.release_date || data?.first_air_date)}{data?.runtime > 0 && <>&nbsp;&#183;&nbsp;{timeConvert(data?.runtime)}</>}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', margin: '15px 0px' }}>
                      {data.genres && data.genres.map((g) => { return <div key={g.id} className='genrelist'>{g.name}</div> })}
                    </div>
                    {data.vote_average !== 0 && <div className='overview'>
                      <StarIcon style={{ color: "#FFD700" }} /> {Math.round(data.vote_average * 10) / 10}<span style={{ fontSize: 'small', opacity: 0.6 }}>/10</span>
                    </div>}
                    {data.tagline && (
                      <div className="tagline"><i>{data.tagline}</i></div>
                    )}
                    {data.number_of_seasons && <div className='overview'>
                      {data.number_of_seasons} Seasons&nbsp;&nbsp;&#183;&nbsp;&nbsp;{data.number_of_episodes} Episodes
                    </div>}
                    <div className='actions'>
                      {auth?.currentUser?.uid && <>
                        <Tooltip title={favourite ? "Remove from Favourite" : 'Add to Favourite'}>
                          <div className='iconBox'>
                            <IconButton style={{ backgroundColor: theme.palette.action.disabledBackground }} onClick={() => handleFavourite()}>
                              {favourite ? <FavoriteIcon color="error" /> : <FavoriteOutlined />}
                            </IconButton>
                            <div className='iconText'>Like</div>
                          </div>
                        </Tooltip>

                        <Tooltip title={watchlist ? "Remove from Watchlist" : 'Add to Watchlist'}>
                          <div className='iconBox'>
                            <IconButton style={{ backgroundColor: theme.palette.action.disabledBackground }} onClick={() => handleWatchlist()}>
                              {watchlist ? <DoneIcon color="warning" /> : <AddIcon />}
                            </IconButton>
                            <div className='iconText'>Watchlist</div>
                          </div>
                        </Tooltip>
                        <Tooltip title={watching ? "Remove from Watching" : "Add to Watching"}>
                          <div className='iconBox'>
                            <IconButton style={{ backgroundColor: theme.palette.action.disabledBackground }} onClick={() => handleWatching()}>
                              {watching ? <PlayCircleFilledWhiteIcon color="warning" /> : <PlayCircleOutlineIcon />}
                            </IconButton>
                            <div className='iconText'>Watching</div>
                          </div>
                        </Tooltip>
                        <Tooltip title={watched ? "Remove from Watched" : 'Add to Watched'}>
                          <div className='iconBox'>
                            <IconButton style={{ backgroundColor: theme.palette.action.disabledBackground }} onClick={() => handleWatched()}>
                              {watched ? <DoneAllIcon color="warning" /> : <DoneAllIcon />}
                            </IconButton>
                            <div className='iconText'>Watched</div>
                          </div>
                        </Tooltip>
                        {type === 'tv' && (tracking || data?.status !== "Ended") && <Tooltip title={tracking ? "Remove from tracking" : "Track show"}>
                          <div className='iconBox'>
                            <IconButton style={{ backgroundColor: theme.palette.action.disabledBackground }} onClick={() => handleTracking()}>
                              {tracking ? <TimelineIcon color="warning" /> : <TimelineIcon />}
                            </IconButton>
                            <div className='iconText'>Tracking</div>
                          </div>
                        </Tooltip>}
                        <Tooltip title="Share">
                          <div className='iconBox'>
                            <IconButton style={{ backgroundColor: theme.palette.action.disabledBackground }} onClick={() => handleShow2()}>
                              <ShareOutlinedIcon />
                            </IconButton>
                            <div className='iconText'>Share</div>
                          </div>
                        </Tooltip>
                        {watchprovider?.path && <Tooltip title={watchprovider.name}>
                          <div className='iconBox'>
                            <IconButton target='_blank' href={watchprovider.link} style={{ backgroundColor: theme.palette.action.disabledBackground }}>
                              <img alt="" src={`https://image.tmdb.org/t/p/w342/${watchprovider.path}`} height={'22px'} width={'22px'} style={{ borderRadius: '4px' }} />
                            </IconButton>
                            <div className='iconText'>Watch on</div>
                          </div>
                        </Tooltip>}
                        <Tooltip title="Add to Feed">
                          <div className='iconBox'>
                            <IconButton style={{ backgroundColor: theme.palette.action.disabledBackground }} onClick={() => handleShow5()}>
                              <PostAddIcon />
                            </IconButton>
                            <div className='iconText'>Feed</div>
                          </div>
                        </Tooltip>
                      </>}
                    </div>
                  </div>
                  <div className='info_flex'>
                    {type === "movie" && <div className='overview' >
                      <h4>Director</h4>
                      <div className='directors'>
                        {director?.length > 0 ? director?.map((cr, index) => {
                          return <div key={cr?.id}>{cr?.name}{index < director?.length - 1 && <>,&nbsp;</>}</div>
                        }) : "Not Available"}
                      </div>
                    </div>}

                    {data.spoken_languages?.length > 0 && (
                      <div className="overview">
                        <h4>Languages</h4>
                        {data.spoken_languages?.map((lang, index) => <span key={index}>{index !== 0 && <>,</>} {lang?.english_name}</span>)}
                      </div>
                    )}
                  </div>
                  {data?.overview && <div className='overview'>
                    <h4>Overview</h4>
                    {data.overview?.length > 100 ? <>
                      {data.overview?.slice(0, 100).concat("...")} <span className='readmore' style={{ color: theme.palette.warning.main }} onClick={handleShowReadMore}>read more</span>
                    </> : data.overview}
                  </div>}
                </div>
              </div>
            </div>
            <br />
            {type === 'tv' && <Seasons value={data} watching={watching} handleWatching={handleWatching2} seasonNumber={seasonNumber} setSeasonNumber={setSeasonNumber} episodeNumber={episodeNumber} setEpisodeNumber={setEpisodeNumber} />}
            <div className='singlecontent'>
              {credit.cast && credit.cast.length !== 0 && <>
                <div className='trending_flex'>
                  <div className='trending_title'>Cast</div>
                </div>
                <div className='cast'>
                  {credit && credit.cast.map((c) => {
                    return <Link to={`/singlecast/${c.id}/${c?.original_name}`} style={{ textDecoration: 'none' }} key={c.id}>
                      <div className='cast_single' key={c.id}>
                        <img alt="" src={c.profile_path ? `https://image.tmdb.org/t/p/w300/${c.profile_path}` : "https://upload.wikimedia.org/wikipedia/en/6/60/No_Picture.jpg"} className='cast_image' />
                        <div style={{ marginTop: '5px' }}>
                          <div className='cast_name' style={{ color: theme.palette.warning.main }}>{c.original_name}</div>
                          <div className='cast_char'>{c.character.length > 30 ? c.character.substring(0, 30).concat('...') : c.character}</div>
                        </div>
                      </div>
                    </Link>
                  })}
                </div></>}
              {video?.length !== 0 && <><br />
                <div className='trending_flex'>
                  <div className='trending_title' >Trailers & More</div>
                </div>
                <div className='trending_scroll' >
                  <Trailers data={video} title={data?.name || data?.title || data?.original_name} />
                </div>
              </>}
              {recommendations?.length !== 0 && <><br />
                <div className='trending_flex'>
                  <div className='trending_title' >Recommendations</div>
                </div>
                <div className='trending_scroll' >
                  {recommendations?.map((data) => {
                    return <SingleContentScroll data={data} id={data.id} key={data.id} type={type} recom={true} />
                  })}
                </div>
              </>}
              {similar?.length !== 0 && <><br />
                <div className='trending_flex'>
                  <div className='trending_title' >Similar</div>
                </div>
                <div className='trending_scroll' >
                  {similar?.map((data) => {
                    return <SingleContentScroll data={data} id={data.id} key={data.id} type={type} recom={true} />
                  })}
                </div>
              </>}
              <br />
              <div className='trending_flex'>
                <div className='trending_title' style={{ display: 'flex', alignItems: 'center' }}>
                  <div >
                    Reviews
                  </div>
                  {auth?.currentUser?.uid && <div onClick={() => handleShow3()} className='addreview' style={{ color: theme.palette.warning.main }}>
                    <AddCircleOutlineIcon fontSize='medium' />
                  </div>}
                </div>
              </div>
              <div className='reviews'>
                {reviews2 && auth?.currentUser?.uid && reviews2.map((data) => {
                  return <div className='single_review' key={data.uid}>
                    <div style={{ display: 'flex', alignItems: 'center' }} >
                      <Link to={data.uid === auth?.currentUser?.uid ? '/profile' : `/user/${data.uid}`} style={{ textDecoration: 'none', fontSize: '18px', color: 'white' }}><div style={{}}>{getUsername(data.uid)}</div></Link>
                      {data.uid === auth?.currentUser?.uid && <div><IconButton onClick={() => removeReview()}><DeleteIcon sx={{ color: theme.palette.error.main }} /></IconButton></div>}
                    </div>
                    <Review review={data.review} />
                  </div>
                })}
                {reviews && reviews.map((data) => {
                  return <div className='single_review' key={data.id}>
                    <div className='review_author_username'>{data.author_details.username}</div>
                    <Review review={data.content} />
                  </div>
                })}
                {reviews.length === 0 && reviews2.length === 0 && <div style={{ marginTop: '30px', display: 'flex', justifyContent: 'center', color: theme.palette.warning.main }}>No Reviews</div>}
              </div>
            </div>
          </div >
        </>
        :
        <div className="loading">
          <CircularProgress color='warning' />
        </div>
      }
    </>
  )
}
