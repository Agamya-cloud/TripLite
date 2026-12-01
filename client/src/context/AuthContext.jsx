import {createContext,useContext,useEffect,useMemo,useState} from "react";import api from "../services/api.js";
const AuthContext=createContext(null);
export function AuthProvider({children}){
 const [user,setUser]=useState(null),[loading,setLoading]=useState(true);
 useEffect(()=>{let active=true;api.get("/auth/me").then(({data})=>{if(active)setUser(data.data.user)}).catch(()=>{if(active)setUser(null)}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
 const value=useMemo(()=>({user,loading,async register(form){const {data}=await api.post("/auth/register",form);setUser(data.data.user);return data.data.user},async login(form){const {data}=await api.post("/auth/login",form);setUser(data.data.user);return data.data.user},async logout(){await api.post("/auth/logout");setUser(null)},async refreshUser(){const {data}=await api.get("/auth/me");setUser(data.data.user);return data.data.user}}),[user,loading]);
 return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth(){const value=useContext(AuthContext);if(!value)throw new Error("useAuth must be used within AuthProvider");return value;}