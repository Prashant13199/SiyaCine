import React from 'react'
import useFetchUserDetails from '../../hooks/useFetchUserDetails'
import { timeDifference } from '../../Services/time'
import './style.css'
import { auth, database } from '../../firebase'
import { Link } from 'react-router-dom'

export default function FeedComment({ data }) {

    const username = useFetchUserDetails(data?.uid, "username")
    const photo = useFetchUserDetails(data?.uid, "photo")

    console.log(data)

    const removeComment = () => {
        database.ref(`Feeds/${data?.feedId}/comments/${data?.id}`)
            .remove()
            .then(() => {
                database.ref(`/Users/${data?.feeduid}/notifications/${data?.id}`).remove().catch((e) => console.log(e))
            })
            .catch((e) => console.log(e))
    }

    return (
        <div className='feed_comment'>
            <Link to={data?.uid === auth?.currentUser?.uid ? '/profile' : `/user/${data?.uid}`} style={{ textDecoration: 'none' }}>
                <img src={photo ?? "https://api.dicebear.com/8.x/fun-emoji/svg?seed=fun?size=96"} className='feed_comment_user_image' />
            </Link>
            <div className='feed_comment_right'>
                <Link to={data?.uid === auth?.currentUser?.uid ? '/profile' : `/user/${data?.uid}`} style={{ textDecoration: 'none' }}>
                    <div className='feed_comment_user_name'>{username ?? "Loading"}</div>
                </Link>
                <div>
                    <span className='feed_comment_text'>{data.comment}</span>
                    <span>{" "}</span>
                    <div>
                        <span className='feed_comment_time'>{timeDifference(new Date(), data.timestamp)}</span>
                        <span>{" "}</span>
                        {auth?.currentUser?.uid === data.uid && <span className='feed_comment_delete' onClick={removeComment}>delete</span>}
                    </div>
                </div>
            </div>
        </div>
    )
}
