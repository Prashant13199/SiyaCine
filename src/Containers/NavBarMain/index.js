import React, { useEffect, useState } from 'react'
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import logo from '../../assets/logo.png'
import { NavLink, useLocation } from "react-router-dom";
import { Badge, Button, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { Modal, NavbarBrand } from 'react-bootstrap';
import Login from '../Login';
import { auth, database } from '../../firebase';
import './style.css';
import { useTheme } from '@mui/material/styles';
import useFetchUserDetails from '../../hooks/useFetchUserDetails';
import { HiOutlineBell } from "react-icons/hi2";
import Notification from '../../Components/Notification/Notification';
import { HiOutlineHome } from "react-icons/hi2";
import { MdOutlineFeed } from "react-icons/md";
import { capitalizeWords } from '../../Services/utlitities';
import { MdOutlineMovie } from "react-icons/md";
import { IoMdTv } from "react-icons/io";
import { GoSearch } from "react-icons/go";

export default function NavBarMain({ top, scrollTop }) {

  const [routeName, setRouteName] = useState('Home')
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const [show2, setShow2] = useState(false);
  const handleClose2 = () => setShow2(false);
  const handleShow2 = () => setShow2(true);

  const location = useLocation()
  const theme = useTheme()
  const [notifications, setNotifications] = useState([])
  const currentPhoto = useFetchUserDetails(auth?.currentUser?.uid, 'photo')

  useEffect(() => {
    database.ref(`/Users/${auth?.currentUser?.uid}/notifications`).orderByChild('timestamp').on('value', snapshot => {
      let arr = []
      snapshot?.forEach((snap) => {
        arr.push(snap.val())
      })
      setNotifications(arr.reverse())
    })
  }, [auth?.currentUser?.uid])

  useEffect(() => {
    if (notifications?.length === 0) {
      handleClose2()
    }
  }, [notifications])

  const getUsername = (user) => {
    database.ref(`/Users/${user}`).once('value', snapshot => {
      setRouteName(snapshot?.val()?.username)
    })
  }

  const removeAllNotifications = () => {
    database.ref(`/Users/${auth?.currentUser?.uid}/notifications`).remove().then(() => {
      setNotifications([])
      handleClose2()
    }).catch((e) => console.log(e))
  }

  useEffect(() => {
    if (location.pathname === '/profile') {
      setRouteName('You')
    } else if (location.pathname?.includes('/user')) {
      getUsername(location.pathname.split('/')[2])
    } else if (location.pathname?.includes('/singlecontent')) {
      setRouteName(location.pathname.split('/')[4])
    } else if (location.pathname?.includes('/singlecast')) {
      setRouteName(location.pathname.split('/')[3])
    } else if (location.pathname?.includes('/Upcoming')) {
      setRouteName('Upcoming')
    } else if (location.pathname?.includes('/now_playing')) {
      setRouteName(location.pathname.split('/')[4])
    } else if (location.pathname?.includes('/trending/movie')) {
      setRouteName('Trending Movies')
    } else if (location.pathname?.includes('/trending/tv')) {
      setRouteName('Trending TV')
    } else if (location.pathname?.includes('/top_rated/movie')) {
      setRouteName('Top Rated Movies')
    } else if (location.pathname?.includes('/top_rated/tv')) {
      setRouteName('Top Rated TV')
    } else if (location.pathname?.includes('/popular/movie')) {
      setRouteName('Popular Movies')
    } else if (location.pathname?.includes('/popular/tv')) {
      setRouteName('Popular TV')
    } else if (location.pathname?.includes('/watchlist')) {
      setRouteName(location.pathname.split('/')[4])
    } else if (location.pathname?.includes('/watching')) {
      setRouteName(location.pathname.split('/')[4])
    } else if (location.pathname?.includes('/watched')) {
      setRouteName(location.pathname.split('/')[4])
    } else if (location.pathname?.includes('/favourites')) {
      setRouteName(location.pathname.split('/')[4])
    } else if (location.pathname?.includes('/discover/movie')) {
      setRouteName('Indian Movies')
    } else if (location.pathname?.includes('/discover/tv')) {
      setRouteName('Indian TV')
    } else if (location.pathname?.includes('/airing_today')) {
      setRouteName('Airing Today')
    } else if (location.pathname?.includes('/provider')) {
      setRouteName(capitalizeWords(location.pathname.split('/')[4]))
    } else if (location.pathname?.includes('/language')) {
      setRouteName(location.pathname.split('/')[4])
    } else if (location.pathname?.includes('/movie')) {
      setRouteName('Movie')
    } else if (location.pathname?.includes('/tv')) {
      setRouteName('TV')
    } else if (location.pathname?.includes('/feed')) {
      setRouteName('Feed')
    } else if (location.pathname?.includes('/search')) {
      setRouteName('Search')
    } else {
      setRouteName('')
    }
  }, [location])

  return (
    <>
      <Modal show={show} onHide={handleClose} centered>
        <Modal.Body style={{ backgroundColor: theme.palette.background.default, borderRadius: '20px' }}>
          <Login handleClose={handleClose} />
        </Modal.Body>
      </Modal>
      <Modal show={show2} onHide={handleClose2} centered>
        <Modal.Body style={{ backgroundColor: theme.palette.background.default }}>
          <div className='modal_header'>
            <h2>Notifications</h2>
            <IconButton onClick={() => handleClose2()}><CloseIcon style={{ color: 'red' }} /></IconButton>
          </div>
          <div className='notification_body'>
            {notifications?.map((noti) => {
              return <Notification noti={noti} handleClose={handleClose2} />
            })}
            <div className='clearAllNotification'>
              <div onClick={removeAllNotifications} className='clearAllText'><CloseIcon fontSize='16px' />clear all</div>
            </div>
          </div>
        </Modal.Body>
      </Modal>
      <Navbar className={top < 50 ? 'navbar_main' : 'navbar_main navbar_main_back'} variant={theme.palette.mode} fixed='top'>
        <div className='navbar_flex'>
          <div>
            {location.pathname === '/' ?
              <img className='navbar_icon' style={{ backdropFilter: 'unset' }} src={logo} alt="logo" />
              : <h3 className='navbartitle'>{routeName}</h3>}
          </div>
          {auth?.currentUser?.uid ?
            <div className='navbar_right'>
              {notifications?.length !== 0 &&
                <div className='nav_notification' onClick={() => {
                  if (notifications?.length) {
                    handleShow2()
                  }
                }}>
                  <Badge badgeContent={notifications?.length} color="warning">
                    <HiOutlineBell className='nav_icon' />
                  </Badge>
                </div>}
              {auth?.currentUser?.uid && <NavLink exact={true} onClick={scrollTop} to='/profile'>
                <img alt="" src={currentPhoto ?? `https://api.dicebear.com/8.x/fun-emoji/svg?seed=loading?size=96`} className={location.pathname === '/profile' ? 'navbar__img_active' : 'navbar__img'} />
              </NavLink>}
            </div>
            :
            <Nav>
              <Button variant='contained' size='small' color="warning" style={{ marginLeft: '5px' }} onClick={handleShow}>Login</Button>
            </Nav>
          }
        </div>
      </Navbar>
      <Navbar className='navbar_back' fixed='bottom'>
        <div className={`${location.pathname === '/' && 'slider slide-to-home' ||
          location.pathname === '/movie' && 'slider slide-to-movie' ||
          location.pathname === '/tv' && 'slider slide-to-tv' ||
          location.pathname === '/search' && 'slider slide-to-search' ||
          location.pathname === '/feed' && 'slider slide-to-feed'}`
        }></div>

        <NavLink onClick={scrollTop} to='/' activeClassName="navlinkActive" className="navlink" exact={true} >
          <HiOutlineHome className='nav_icon' />
          Home
        </NavLink>
        <NavLink onClick={scrollTop} to='/movie' activeClassName="navlinkActive" className="navlink" exact={true} >
          <MdOutlineMovie className='nav_icon' />
          Movie
        </NavLink>
        <NavLink onClick={scrollTop} to='/tv' activeClassName="navlinkActive" className="navlink" exact={true} >
          <IoMdTv className='nav_icon' />
          TV
        </NavLink>
        <NavLink onClick={scrollTop} to='/search' activeClassName="navlinkActive" className="navlink" exact={true}>
          <GoSearch className='nav_icon' />
          Search
        </NavLink>
        {auth?.currentUser?.uid && <NavLink onClick={scrollTop} to='/feed' activeClassName="navlinkActive" className="navlink" exact={true} >
          <MdOutlineFeed className='nav_icon' />
          Feed
        </NavLink>}

      </Navbar>
    </>
  )
}
