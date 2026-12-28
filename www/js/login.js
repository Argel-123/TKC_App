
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








    login.addEventListener('submit', async(e)=>{
        e.preventDefault();

        const API_URL = 'https://tkc.onrender.com';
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

 
    



