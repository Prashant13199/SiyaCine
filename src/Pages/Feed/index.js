import React, { useEffect, useState } from 'react';
import './style.css';
import useFetchFeed from '../../hooks/useFetchFeed';
import SingleFeed from '../../Components/SingleFeed';
import { CircularProgress } from '@mui/material';
import { useQuery } from '../../Services/utlitities';
import { FaBoxOpen } from "react-icons/fa";

export default function Feed() {

    let data = useQuery();
    const id = data.get('id');
    const [refresh, setRefresh] = useState(false)
    const [feeds, loading] = useFetchFeed("feed", "", refresh)

    useEffect(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: "end", inline: "end", });
    }, [id, feeds])

    console.log(loading, feeds?.length)

    return (
        <div className='feed'>
            {!loading ? feeds?.map((feed) => {
                return <SingleFeed feed={feed} refresh={refresh} setRefresh={setRefresh} />
            }) : <div className="loading">
                <CircularProgress color='warning' />
            </div>}
            {(!loading && feeds?.length === 0) &&
                <div className='empty_container'>
                    <FaBoxOpen className='empty_icon' />
                    <div className='empty_text'>No feeds to show</div>
                </div>
            }
        </div>
    )
}
