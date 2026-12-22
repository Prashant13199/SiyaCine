import React from 'react';
import { auth, database } from "../firebase";
import { useLocation } from 'react-router-dom';

export const getUsername = (id) => {
    let name = ""
    database.ref(`/Users/${id}`).on('value', snapshot => {
        name = snapshot.val()?.username
    })
    return name;
}

export const getTimeLeft = (duration) => {
    let hr = Math.floor(duration / 3600)
    let min = Math.floor((duration % 3600) / 60)
    if (hr > 0) {
        return `${hr}h ${min}m`
    } else {
        return `${min}m`
    }
}

export const capitalizeWords = (str) => {
    return str
        .split(' ') // Split string into an array of words
        .map(word => word.charAt(0).toUpperCase() + word.slice(1)) // Capitalize first letter
        .join(' '); // Join array elements back into a string
}

export function getRandomInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function makeid(length) {
    var result = "";
    var characters =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    var charactersLength = characters.length;
    for (var i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
}

export function addNotification(uid, id, text, poster, feed, type, name) {
    const notiId = makeid(10)
    database.ref(`/Users/${uid}/notifications/${notiId}`).update({
        notiId: notiId,
        timestamp: Date.now(),
        byuid: auth?.currentUser?.uid,
        id: id,
        text: text,
        poster: poster,
        feed: feed,
        type: type,
        name: name
    }).catch((e) => console.log(e))
}

export function useQuery() {
    const { search } = useLocation();
    return React.useMemo(() => new URLSearchParams(search), [search]);
}