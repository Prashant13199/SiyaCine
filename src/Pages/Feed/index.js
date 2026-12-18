import React, { useEffect, useState } from 'react'
import './style.css'
import useFetchFeed from '../../hooks/useFetchFeed'
import SingleFeed from '../../Components/SingleFeed'
import { CircularProgress } from '@mui/material'
import { useQuery } from '../../Services/utlitities'


export default function Feed() {

    let data = useQuery();
    const id = data.get('id');
    const [refresh, setRefresh] = useState(false)
    const feeds = useFetchFeed("feed", "", refresh)

    useEffect(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: "end", inline: "end", });
    }, [id, feeds])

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
