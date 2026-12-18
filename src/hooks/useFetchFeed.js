import { useEffect, useState } from 'react'
import { database } from '../firebase'

export default function useFetchFeed(type, id, refresh) {

    const [content, setContent] = useState([])

    useEffect(() => {
        if (type === "feed") {
            database.ref(`/Feeds`).orderByChild("timestamp").once('value', snapshot => {
                let arr = []
                snapshot?.forEach((snap) => {
                    arr.push(snap.val())
                })
                setContent(arr.reverse())
            })
        } else if (type === "likes") {
            database.ref(`/Feeds/${id}/${type}`).orderByChild("timestamp").once('value', snapshot => {
                let arr = []
                snapshot?.forEach((snap) => {
                    arr.push(snap.val())
                })
                setContent(arr.reverse())
            })
        }

    }, [refresh, type, id])

    return content;
}
