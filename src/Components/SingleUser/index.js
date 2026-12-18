import React from 'react'
import useFetchUserDetails from '../../hooks/useFetchUserDetails'
import './style.css'
import { Link } from 'react-router-dom'
import { auth } from '../../firebase'

export default function SingleUser({ user }) {
    const username = useFetchUserDetails(user, "username")
    const photo = useFetchUserDetails(user, "photo")
    return (
        <Link to={user === auth?.currentUser?.uid ? '/profile' : `/user/${user}`} style={{ textDecoration: 'none' }}>
            <div className='single_user'>
                <img src={photo ?? 'https://api.dicebear.com/8.x/fun-emoji/svg?seed=fun?size=96'} className='single_user_pic' />
                <div className='single_user_name'>{username ?? "Loading"}</div>
            </div>
        </Link>
    )
}
