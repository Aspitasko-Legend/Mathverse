import React,{lazy,Suspense} from 'react';import {createRoot} from 'react-dom/client';import App from './App.jsx';import './styles.css';
const Admin=lazy(()=>import('./Admin.jsx'));const isAdmin=location.pathname.replace(/\/+$/,'')==='/admin';
createRoot(document.getElementById('root')).render(isAdmin?<Suspense fallback={null}><Admin/></Suspense>:<App/>);
if(!isAdmin&&'serviceWorker' in navigator&&import.meta.env.PROD)navigator.serviceWorker.register('/sw.js').catch(()=>{});
