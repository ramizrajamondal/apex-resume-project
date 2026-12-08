import { createContext, useState } from "react";

export const UserContext = createContext();

export const UserContexProvider = ({children}) => {
    const backendurl = import.meta.env.VITE_BACKEND_URL;
    const[usertoken,setUserToken] = useState(localStorage.getItem('usertoken') ? localStorage.getItem('usertoken') : '');
    const[username,setUserName] = useState(localStorage.getItem('username') ? localStorage.getItem('username') : '');
    const value = {backendurl,usertoken,setUserToken,username,setUserName}
    return (
        <UserContext.Provider value={value}>
           {children}
        </UserContext.Provider>
    )
}
