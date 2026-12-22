import { useEffect, useState } from 'react'
import { database } from '../firebase'

export default function useFetchFeed(type, id) {

    const [content, setContent] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (type === "feed") {
            database.ref(`/Feeds`).orderByChild("timestamp").on('value', snapshot => {
                let arr = []
                snapshot?.forEach((snap) => {
                    arr.push(snap.val())
                })
                setContent(arr.reverse())
                setLoading(false)
            })
        } else {
            database.ref(`/Feeds/${id}/${type}`).orderByChild("timestamp").on('value', snapshot => {
                let arr = []
                snapshot?.forEach((snap) => {
                    arr.push(snap.val())
                })
                setContent(arr.reverse())
                setLoading(false)
            })
        }
    }, [type, id])

    return [content, loading];
}
