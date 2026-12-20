import React, { useState } from 'react'
import './style.css'
import useFetchUserDetails from '../../hooks/useFetchUserDetails'
import { Link } from 'react-router-dom/cjs/react-router-dom.min'
import { auth, database } from '../../firebase'
import { timeDifference } from '../../Services/time';

export default function Notification({ noti, handleClose }) {

    const photo = useFetchUserDetails(noti?.byuid, 'photo')
    const username = useFetchUserDetails(noti?.byuid, 'username')
    const connectID = [auth?.currentUser?.uid, noti?.byuid].sort().join(':')
    const currentUsername = useFetchUserDetails(auth?.currentUser?.uid, 'username')

    const [show, setShow] = useState(false);

    const removeNotification = () => {
        database.ref(`/Users/${auth?.currentUser?.uid}/notifications/${noti.notiId}`)
            .remove().then(() => {
                if (noti?.connection) {
                    database.ref(`Connections/${connectID}`).remove()
                        .catch((e) => console.log(e))
                }
            }).catch((e) => {
                console.log(e)
            })
    }

    const acceptConnection = () => {
        database.ref(`Connections/${connectID}`).update({
            connected: true,
            requested: false
        }).then(() => {
            console.log('Connection accepted')
            database.ref(`/Users/${noti?.byuid}/notifications/${auth?.currentUser?.uid}`).update({
                timestamp: Date.now(),
                by: currentUsername,
                byuid: auth?.currentUser?.uid,
                id: auth?.currentUser?.uid,
                text: `${currentUsername} accepted your connection request`,
            }).then(() => {
                database.ref(`/Users/${auth?.currentUser?.uid}/notifications/${noti.id}`).remove()
                    .catch((e) => console.log(e))
            }).catch((e) => console.log(e))
        }).catch((e) => console.log(e))
    }

    return (
        <>
            <div className='notification'>
                <div className='notification_header'>
                    <Link onClick={handleClose} to={`/user/${noti.byuid}`}>
                        <img src={photo ?? `https://api.dicebear.com/9.x/dylan/svg?seed=${username}?size=96`} className='notification_image' />
                    </Link>
                    <div className='notification_right'>
                        {noti.text} <span className='noti_time'>{timeDifference(new Date(), new Date(noti.timestamp))}</span>
                        <div className='notification_btns'>
                            {noti?.connection && <div onClick={acceptConnection} className='notification_accept'>accept</div>}
                            {noti?.comment && <div onClick={() => setShow(!show)} className='notification_delete'>note&nbsp;&nbsp;</div>}
                            <div onClick={removeNotification} className='notification_delete'>{noti?.connection ? 'decline' : 'clear'}</div>
                        </div>
                    </div>
                </div>
                {noti?.poster && <Link onClick={handleClose} to={noti?.feed ? `/feed?id=${noti?.id}` : `/singlecontent/${noti.id}/${noti.type}/${noti?.name}`}>
                    <img src={noti.poster ? `https://image.tmdb.org/t/p/w342/${noti.poster}` : "https://moviereelist.com/wp-content/uploads/2019/07/poster-placeholder.jpg"} className='notification_poster' />
                </Link>}
            </div>
            {show && <div className='noti_comment'>
                <div>
                    <span className='suggestionNoteText'>Note:</span> {noti?.comment}
                </div>
                <div onClick={() => setShow(!show)} className='notification_delete'>{'close'}</div>
            </div>}
        </>
    )
}
