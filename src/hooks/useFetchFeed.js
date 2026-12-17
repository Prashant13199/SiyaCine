import { useEffect, useState } from 'react'
import { database } from '../firebase'

export default function useFetchFeed(refresh) {

    const [content, setContent] = useState([])

    useEffect(() => {
        database.ref(`/Feeds`).orderByChild("timestamp").once('value', snapshot => {
            let arr = []
            snapshot?.forEach((snap) => {
                arr.push(snap.val())
            })
            setContent(arr.reverse())
        })
    }, [refresh])

    return content;
}
