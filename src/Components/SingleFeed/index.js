import React, { useEffect, useState } from 'react'
import './style.css'
import useFetchUserDetails from '../../hooks/useFetchUserDetails'
import { Button, IconButton, Tooltip } from '@mui/material';
import { timeDifference } from '../../Services/time';
import { Link, useHistory } from 'react-router-dom';
import { auth, database } from '../../firebase';
import { FiMessageCircle } from "react-icons/fi";
import { RiDeleteBin7Line } from "react-icons/ri";
import { GoHeart } from "react-icons/go";
import { GoHeartFill } from "react-icons/go";
import useFetchFeed from "../../hooks/useFetchFeed"
import { addNotification } from '../../Services/utlitities';
import { Modal } from 'react-bootstrap';
import CloseIcon from '@mui/icons-material/Close';
import SingleUser from '../SingleUser';
import { VscWarning } from "react-icons/vsc";
import AddFeedComment from '../AddFeedComment';
import FeedComment from '../FeedComment';

export default function SingleFeed({ feed }) {

    const history = useHistory()
    const [like, setLike] = useState(false)

    const photo = useFetchUserDetails(feed.uid, 'photo')
    const username = useFetchUserDetails(feed.uid, 'username')
    const currentUsername = useFetchUserDetails(auth?.currentUser?.uid, 'username')
    const [likes] = useFetchFeed("likes", feed?.id)
    const [comments] = useFetchFeed("comments", feed?.id)
    const [hearts, setHearts] = useState([]);
    const [showLikes, setShowLikes] = useState(false);
    const [showComments, setShowComments] = useState(false);
    const [showDelete, setShowDelete] = useState(false);

    const onLikeClick = (e) => {
        if (!like) {
            const burst = Array.from({ length: 10 }, (_, i) => ({
                id: Date.now() + i,
                x: Math.floor(Math.random() * 80) - 40,
                y: -(Math.floor(Math.random() * 50) + 60),
                delay: Math.random() * 0.25,
                size: Math.floor(Math.random() * 10) + 12,
            }));
            setHearts((prev) => [...prev, ...burst]);
            setTimeout(() => {
                setHearts((prev) =>
                    prev.filter((h) => !burst.some((b) => b.id === h.id))
                );
            }, 1000);
        }
        handleLike()
    };

    useEffect(() => {
        const hasLiked = [...likes].filter((like) => like.uid === auth?.currentUser?.uid)
        setLike(hasLiked?.length)
    }, [likes])

    const deletePost = () => {
        database.ref(`Feeds/${feed.id}`).remove().then(() => {
            setShowDelete(false)
        }).catch((e) => console.log(e));
    }

    const handleLike = () => {
        if (like) {
            database.ref(`Feeds/${feed.id}/likes/${auth?.currentUser?.uid}`).remove().then(() => {
                setLike(false)
                database.ref(`/Users/${feed?.uid}/notifications/${feed?.id}`).remove().catch((e) => console.log(e))
            }).catch((e) => console.log(e));
        } else {
            database.ref(`Feeds/${feed.id}/likes/${auth?.currentUser?.uid}`).set({
                uid: auth?.currentUser?.uid,
                timestamp: Date.now()
            }).then(() => {
                setLike(true)
                if (auth?.currentUser?.uid !== feed?.uid) {
                    addNotification(feed?.uid, feed?.id, `${currentUsername} liked your feed`, feed?.photo, true, feed?.type, feed?.title)
                }
            }).catch((e) => console.log(e));
        }
    }

    return (
        <>
            <Modal size='md' show={showLikes} onHide={() => setShowLikes(false)} centered>
                <Modal.Body>
                    <div className='modal_header'>
                        <h2>Likes</h2>
                        <IconButton onClick={() => setShowLikes(false)}><CloseIcon style={{ color: 'red' }} /></IconButton>
                    </div>
                    <div style={{ height: '50vh', overflowY: 'auto' }}>
                        {likes?.map((like) => {
                            return (
                                <SingleUser like={like} />
                            )
                        })}
                    </div>
                </Modal.Body>
            </Modal>

            <Modal size='md' show={showComments} onHide={() => setShowComments(false)} centered>
                <Modal.Body>
                    <div className='modal_header'>
                        <h2>Comments</h2>
                        <IconButton onClick={() => setShowComments(false)}><CloseIcon style={{ color: 'red' }} /></IconButton>
                    </div>
                    <div style={{ height: '50vh', overflowY: 'auto' }}>
                        {comments?.map((comment) => {
                            return (
                                <FeedComment data={comment} />
                            )
                        })}
                    </div>
                    <br />
                    <AddFeedComment feed={feed} />
                </Modal.Body>
            </Modal>

            <Modal size='md' show={showDelete} onHide={() => setShowDelete(false)} centered>
                <Modal.Body>
                    <div className='logout_container'>
                        <div className='logout_body'>
                            <VscWarning className='logout_icon' />
                            Are you sure to delete?
                        </div>
                        <div className='logout_buttons'>
                            <Button className='connect_btn logout_btn' variant='contained' onClick={() => setShowDelete(false)}>No</Button>
                            <Button className='connect_btn logout_btn' variant='contained' color='error' onClick={() => deletePost()}>Yes</Button>
                        </div>
                    </div>
                </Modal.Body>
            </Modal>

            <div className='single_feed' id={feed?.id}>
                <img className='feed_photo' src={feed?.photo ?? "https://moviereelist.com/wp-content/uploads/2019/07/poster-placeholder.jpg"} />
                <div className='feed_details'>
                    <span className='feed_ptitle' onClick={() => history.push(`/singlecontent/${feed.pid}/${feed.type}/${feed?.title}`)}>{feed.title}</span>
                    <span className='feed_caption'>{" "}{feed.caption}</span>
                    <div className='feed_bottom'>
                        <Link className="feed_user_link" to={auth?.currentUser?.uid === feed.uid ? '/profile' : `/user/${feed.uid}`}>
                            <div className='feed_title'>
                                <img className='feed_user_img' src={photo ?? 'https://api.dicebear.com/8.x/fun-emoji/svg?seed=fun?size=96'} />
                                <div>
                                    <div className='feed_user_name'>{username ?? 'Loading'}</div>
                                    <div className='feed_time'>{timeDifference(new Date(), feed.timestamp)}</div>
                                </div>
                            </div>
                        </Link>
                        <div className='feed_actions'>
                            <div className='feed_like_box'>
                                <Tooltip title="Like" placement='top'>
                                    <div style={{ position: "relative", display: "inline-block" }}>
                                        {hearts.map((h) => (
                                            <span
                                                key={h.id}
                                                className="floating-heart"
                                                style={{
                                                    "--x": `${h.x}px`,
                                                    "--y": `${h.y}px`,
                                                    fontSize: `${h.size}px`,
                                                    animationDelay: `${h.delay}s`,
                                                }}
                                            >
                                                <GoHeartFill color="red" />
                                            </span>
                                        ))}
                                        <IconButton onClick={onLikeClick}>
                                            {like ? <GoHeartFill color="red" /> : <GoHeart />}
                                        </IconButton>
                                    </div>
                                </Tooltip>
                                {likes?.length > 0 && <div onClick={() => setShowLikes(true)} className='feed_like_count'>{likes?.length}</div>}
                            </div>
                            <div className='feed_like_box' onClick={() => setShowComments(true)}>
                                <Tooltip title="Comment" placement='top'>
                                    <IconButton>
                                        <FiMessageCircle />
                                    </IconButton>
                                </Tooltip>
                                {comments?.length > 0 && <div className='feed_like_count'>{comments?.length}</div>}
                            </div>
                            {auth?.currentUser?.uid === feed.uid &&
                                <Tooltip title="Delete" placement='top'>
                                    <IconButton className='feed_delete' onClick={() => setShowDelete(true)}>
                                        <RiDeleteBin7Line />
                                    </IconButton>
                                </Tooltip>}
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}
