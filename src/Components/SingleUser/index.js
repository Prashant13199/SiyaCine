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
                <img src={photo} className='single_user_pic' />
                <div className='single_user_name'>{username}</div>
            </div>
        </Link>
    )
}
