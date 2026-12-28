
// import { createElement } from "react";
// import { Database } from "./db";

// let db;
// const conn = require("./db");
   


document.addEventListener('DOMContentLoaded',()=>{
    
const login = document.getElementById('form-login');
// const introOut = document.querySelector('.container');
// const role = document.querySelector('.role');

const password = document.getElementById('password');
const toogle = document.getElementById('toggle');
const eye = toogle.querySelector('.eye-icon');
const eyeOff = toogle.querySelector('.eye-off-icon');

let upperCase = document.getElementById('upper');
let digit = document.getElementById('number');
let specialChar = document.getElementById('special');
let minlenght = document.getElementById('length');

const googleBtn = document.getElementById('signin-google');
const API_URL = 'https://tkc-app.onrender.com';


const routes = {
    farmer: 'pages/farmer.html',
    DA: 'pages/DA.html'
}


const rules = [
    {element: upperCase, test: value =>/[A-Z]/.test(value) },
    {element: digit, test: value =>/[0-9]/.test(value) },
    {element: specialChar, test: value =>/[!@#$%^&*]/.test(value) },
    {element: minlenght, test: value => value.length >= 8 }
]


function checkPassword(value){
    rules.forEach(rule =>{
        rule.element.classList.toggle('valid',rule.test(value));
    })
}
password.addEventListener('input',()=> checkPassword(password.value));
    

        const checkInternet = async ()=>{
    try{
    // const online = await fetch('https://www.google.com/generate_204',{mode:"no-cors", cache:"no-store"});
        await fetch('https://www.google.com/generate_204',{mode:"no-cors", cache:"no-store"});
    // return online.status >= 200 && online.status < 300;
    return true;
    }catch(err){
        // console.log("Fetch Failed: ", err.message);
        return false;
    };
}

    setInterval(async()=>{
    const internet = await checkInternet();
    if(internet){
        console.log('Internet Access');
    }else{
        alert(`No internet access.`);
        console.log('Internet Denied');
    }
},1000);



    toogle.addEventListener('click',()=>{
        const ishidden = password.type === 'text';
        password.type = ishidden ? 'password' : 'text';
        eye.classList.toggle('hidden', !ishidden);
        eyeOff.classList.toggle('hidden', ishidden);
    });


// ===== Google sign-in =====
const GOOGLE_WEB_CLIENT_ID = '721143276157-fgseuskhdbik27n7bbcjj35dtuhp5blk.apps.googleusercontent.com';
const googleWebBtn = document.getElementById('google-web-btn');
const isAndroidApp = !!(window.cordova && window.cordova.platformId === 'android');

// Sends the Google ID token to the server, then opens the page for the role
async function sendGoogleIdToken(idToken) {
    const role = document.querySelector('select[name="role"]').value;
    try {
        const res = await fetch(API_URL + '/api/auth/google', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idToken, role })
        });
        const result = await res.json();
        if (!res.ok) {
            alert(result.error || 'Google sign-in failed.');
            return;
        }

        const destination = routes[result.role];
        if (!destination) {
            alert('Role access denied. Account role: ' + result.role);
            return;
        }

        if (result.role !== role) {
            alert('This Google account is registered as ' + result.role + '.');
        }

        localStorage.setItem('tkcUser', JSON.stringify({ username: result.username, role: result.role }));
        window.location.href = destination;
    } catch (err) {
        console.error(err);
        alert('could not reach the server.');
    }
}
if (isAndroidApp) {
    // Android app: use the native Google plugin
    googleWebBtn.style.display = 'none';

    googleBtn.addEventListener('click', () => {
        const role = document.querySelector('select[name="role"]').value;
        if (!role) {
            alert('Select your role first.');
            return;
        }
        if (!window.plugins || !window.plugins.googleplus) {
            alert('Google sign-in is not ready yet. Close the app and try again.');
            return;
        }
        window.plugins.googleplus.login(
            { webClientId: GOOGLE_WEB_CLIENT_ID },
            (obj) => sendGoogleIdToken(obj.idToken),
            (err) => alert('Google sign-in was cancelled or failed: ' + err)
        );
    });
} else {
    // Browser and hosted website: use Google's sign-in button
    googleBtn.style.display = 'none';
    loadGoogleWeb();
}

function loadGoogleWeb() {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.onload = () => {
        google.accounts.id.initialize({
            client_id: GOOGLE_WEB_CLIENT_ID,
            callback: (response) => sendGoogleIdToken(response.credential)
        });
        googleWebBtn.style.width = '100%';
        google.accounts.id.renderButton(googleWebBtn, {
            theme: 'outline',
            size: 'large',
            text: 'signin_with',
            width: Math.max(200, Math.min(googleWebBtn.clientWidth, 400))
        });
    };
    script.onerror = () => alert('Could not load Google sign-in. Check your internet connection.');
    document.head.appendChild(script);
}




    login.addEventListener('submit', async(e)=>{
        e.preventDefault();

        const API_URL = 'https://tkc-app.onrender.com';
        const data = Object.fromEntries(new FormData(login));
        let res;
        try{
             res = await fetch(API_URL + '/api/register',{
                method:'POST',
                headers:{'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            }); 
        }catch(err){
            console.error(err);
            alert('could not reach the server.' + location.origin + '/api/register');
            return;
        }

        const result = await res.json().catch(()=>{});
            if(!res.ok){
                alert(result.error || `Server responded with ${res.status}`);
                return;
            }

            alert('Account created!');
            // localStorage.setItem('tkcUser',JSON.stringify({username: result.username, role:result.role}));
            localStorage.setItem('tkcUser', JSON.stringify({ username: result.username, role: result.role }));
            login.reset();
            checkPassword('');
            // // introOut.classList.add('active');
            const distination = routes[result.role];
            if(distination){
                setTimeout(()=>{
                    window.location.href = distination;
                },1000);
            }else{
                alert('Role access denied.');
            }
            
    });
});




// document.addEventListener('deviceready',()=>{ 
    





//     // db = window.sqlitePlugin.openDatabase({
        
//     //     name:"TKC.db",
//     //     location:"default",
//     //     createFromLocation: 1,
//     // })

//     },false);

 
    



