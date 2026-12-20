import React from 'react'
import useFetchUserDetails from '../../hooks/useFetchUserDetails'
import './style.css'
import { Link } from 'react-router-dom'
import { auth } from '../../firebase'
import { timeDifference } from '../../Services/time'

export default function SingleUser({ like }) {
    const username = useFetchUserDetails(like.uid, "username")
    const photo = useFetchUserDetails(like.uid, "photo")
    return (
        <Link to={like.uid === auth?.currentUser?.uid ? '/profile' : `/user/${like.uid}`} style={{ textDecoration: 'none' }}>
            <div className='single_user'>
                <img src={photo ?? 'https://api.dicebear.com/8.x/fun-emoji/svg?seed=fun?size=96'} className='single_user_pic' />
                <div className='single_user_right'>
                    <div className='single_user_name'>{username ?? "Loading"}</div>
                    <div className='single_user_time'>{timeDifference(new Date(), like.timestamp)}</div>
                </div>
            </div>
        </Link>
    )
}
