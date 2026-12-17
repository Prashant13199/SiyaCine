import React from 'react'
import './style.css'
import useFetchUserDetails from '../../hooks/useFetchUserDetails'
import ThumbUpOffAltIcon from '@mui/icons-material/ThumbUpOffAlt';
import ThumbUpAltIcon from '@mui/icons-material/ThumbUpAlt';
import InsertCommentIcon from '@mui/icons-material/InsertComment';
import { IconButton } from '@mui/material';
import { timeDifference } from '../../Services/time';
import { Link, useHistory } from 'react-router-dom';
import { auth, database } from '../../firebase';
import DeleteIcon from '@mui/icons-material/Delete';

export default function SingleFeed({ feed, refresh, setRefresh }) {
    const history = useHistory()
    const photo = useFetchUserDetails(feed.uid, 'photo')
    const username = useFetchUserDetails(feed.uid, 'username')

    const deletePost = () => {
        database.ref(`Feeds/${feed.id}`).remove().then(() => setRefresh(!refresh)).catch((e) => console.log(e));
    }

    return (
        <div className='single_feed'>
            <Link className="feed_user_link" to={auth?.currentUser?.uid === feed.uid ? '/profile' : `/user/${feed.uid}`}>
                <div className='feed_title'>
                    <img className='feed_user_img' src={photo} />
                    <div className='feed_title_right'>
                        <div className='feed_user_name'>{username}</div>
                        <div className='feed_time'>{timeDifference(new Date(), feed.timestamp)}</div>
                    </div>
                </div>
            </Link>
            <div className='feed_caption'>{feed.caption}</div>
            <img className='feed_photo' src={feed.photo} />
            <div className='feed_ptitle' onClick={() => history.push(`/singlecontent/${feed.pid}/${feed.type}/${feed?.title}`)}>{feed.title}</div>
            <div className='feed_actions'>
                <IconButton>
                    <ThumbUpOffAltIcon />
                </IconButton>
                <IconButton>
                    <InsertCommentIcon />
                </IconButton>
                {auth?.currentUser?.uid === feed.uid && <IconButton onClick={deletePost}>
                    <DeleteIcon />
                </IconButton>}
            </div>
        </div>
    )
}
