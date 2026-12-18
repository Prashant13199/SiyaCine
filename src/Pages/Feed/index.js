import React, { useState } from 'react'
import './style.css'
import useFetchFeed from '../../hooks/useFetchFeed'
import SingleFeed from '../../Components/SingleFeed'
import { CircularProgress } from '@mui/material'

export default function Feed() {
    const [refresh, setRefresh] = useState(false)
    const feeds = useFetchFeed("feed", "", refresh)

    return (
        <div className='feed'>
            {feeds?.length > 0 ? feeds?.map((feed) => {
                return <div>
                    <SingleFeed feed={feed} refresh={refresh} setRefresh={setRefresh} />
                </div>
            }) : <div className="loading">
                <CircularProgress color='warning' />
            </div>}
        </div>
    )
}
