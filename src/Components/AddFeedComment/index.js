import { IconButton, InputBase, Paper } from '@mui/material'
import React, { useState } from 'react'
import { LuSendHorizontal } from "react-icons/lu";
import { auth, database } from '../../firebase';
import { addNotification, makeid } from '../../Services/utlitities';
import useFetchUserDetails from '../../hooks/useFetchUserDetails';

export default function AddFeedComment({ feed, refresh, setRefresh }) {

    const [input, setInput] = useState('');
    const currentUsername = useFetchUserDetails(auth?.currentUser?.uid, "username");

    const addComment = () => {
        if (input) {
            const id = makeid(10);
            database.ref(`Feeds/${feed?.id}/comments/${id}`).set({
                comment: input,
                uid: auth?.currentUser?.uid,
                timestamp: Date.now(),
                feedId: feed?.id,
                id: id
            }).then(() => {
                setRefresh(!refresh)
                setInput('')
                if (auth?.currentUser?.uid !== feed?.uid) {
                    addNotification(feed?.uid, feed?.id, `${currentUsername} commented ${input} on your feed`, feed?.photo, true, feed?.type, feed?.title)
                }
            }).catch((e) => console.log(e))
        }
    }

    return (
        <div>
            <Paper component="form" className='search_container'>
                <InputBase
                    sx={{ ml: 1, flex: 1 }}
                    className='input_search'
                    placeholder={"Start typing here"}
                    inputProps={{ 'aria-label': 'Search for movies or shows' }}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.keyCode === 13) {
                            e.preventDefault()
                            addComment()
                        }
                    }}
                />
                <IconButton disabled={!input} type="button" sx={{ p: '6px' }} aria-label="search" onClick={() => addComment()} >
                    <LuSendHorizontal />
                </IconButton>
            </Paper>
        </div>
    )
}
