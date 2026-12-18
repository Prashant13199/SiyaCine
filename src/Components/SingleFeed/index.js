import React, { useEffect, useState } from 'react'
import './style.css'
import useFetchUserDetails from '../../hooks/useFetchUserDetails'
import { IconButton, Tooltip } from '@mui/material';
import { timeDifference } from '../../Services/time';
import { Link, useHistory } from 'react-router-dom';
import { auth, database } from '../../firebase';
import { FiMessageCircle } from "react-icons/fi";
import { RiDeleteBin7Line } from "react-icons/ri";
import { GoHeart } from "react-icons/go";
import { GoHeartFill } from "react-icons/go";
import useFetchFeed from "../../hooks/useFetchFeed"

export default function SingleFeed({ feed, refresh, setRefresh }) {

    const history = useHistory()
    const [like, setLike] = useState(false)

    const photo = useFetchUserDetails(feed.uid, 'photo')
    const username = useFetchUserDetails(feed.uid, 'username')
    const likes = useFetchFeed("likes", feed?.id, refresh)

    useEffect(() => {
        const hasLiked = [...likes].filter((like) => like.uid === auth?.currentUser?.uid)
        setLike(hasLiked?.length)
    }, [likes])

    const deletePost = () => {
        database.ref(`Feeds/${feed.id}`).remove().then(() => setRefresh(!refresh)).catch((e) => console.log(e));
    }

    const handleLike = () => {
        if (like) {
            database.ref(`Feeds/${feed.id}/likes/${auth?.currentUser?.uid}`).remove().then(() => setLike(false)).catch((e) => console.log(e));
        } else {
            database.ref(`Feeds/${feed.id}/likes/${auth?.currentUser?.uid}`).set({
                uid: auth?.currentUser?.uid,
                timestamp: Date.now()
            }).then(() => setLike(true)).catch((e) => console.log(e));
        }
        setRefresh(!refresh)
    }

    return (
        <div className='single_feed'>
            <Link className="feed_user_link" to={auth?.currentUser?.uid === feed.uid ? '/profile' : `/user/${feed.uid}`}>
                <div className='feed_title'>
                    <img className='feed_user_img' src={photo} />
                    <div className='feed_title_right'>
                        <span className='feed_user_name'>{username}</span>
                        <span>&nbsp;&middot;&nbsp;</span>
                        <span className='feed_time'>{timeDifference(new Date(), feed.timestamp)}</span>
                    </div>
                </div>
            </Link>
            <img className='feed_photo' src={feed.photo} />
            <div className='feed_actions'>
                <div className='feed_actions_left'>
                    <div className='feed_like_box'>
                        <Tooltip title="Like" placement='top'>
                            <IconButton onClick={handleLike}>
                                {like ? <GoHeartFill color="red" /> : <GoHeart />}
                            </IconButton>
                        </Tooltip>
                        {likes?.length > 0 && <div className='feed_like_count'>{likes?.length}</div>}
                    </div>
                    <Tooltip title="Comment" placement='top'>
                        <IconButton>
                            <FiMessageCircle />
                        </IconButton>
                    </Tooltip>
                </div>
                {auth?.currentUser?.uid === feed.uid &&
                    <Tooltip title="Delete" placement='top'>
                        <IconButton className='feed_delete' onClick={deletePost}>
                            <RiDeleteBin7Line />
                        </IconButton>
                    </Tooltip>}
            </div>
            <div>
                <span className='feed_ptitle' onClick={() => history.push(`/singlecontent/${feed.pid}/${feed.type}/${feed?.title}`)}>{feed.title}</span>
                <span className='feed_caption'>{" "}{feed.caption}</span>
            </div>
        </div>
    )
}
