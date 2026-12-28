
// document.addEventListener("deviceready",()=>{
//     document.addEventListener("online",()=>console.log("Online"),false);
//     document.addEventListener("offline",()=>console.log("Offline"),false);
// },false);


document.addEventListener('DOMContentLoaded',()=>{

    const routes ={
        farmer: 'pages/farmer.html',
        DA:'pages/DA.html'
    }

    const checkInternet = async ()=>{
    try{
    // const online = await fetch('https://www.google.com/generate_204',{mode:"no-cors", cache:"no-store"});
        await fetch('https://www.google.com/generate_204',{mode:"no-cors", cache:"no-store"});
    // return online.status >= 200 && online.status < 300;
    return true;
    }catch(err){
        // console.log("Fetch Failed: ", err.message);
        return false;
    }
}

    let logo = document.querySelectorAll('.logo');
    let img = document.querySelector('.logoimg');
    // let span = document.querySelector()
    let intro = document.querySelector('.container');
    let introPlayed = false;
    const warning = document.querySelector('.StatusMessage');
    const button = document.getElementById('toggle');
    let dismissed = false;

    button.addEventListener('click',()=>{
        dismissed = true;
        warning.classList.remove('pop');
    });

    function getNextPage(){
        try{
            const saved = JSON.parse(localStorage.getItem('tkcUser'));
            return(saved && routes[saved.role]) || 'login.html';
        }catch(err){
            return 'login.html';
        }
    }


function playIntro(){
    setTimeout(()=>{
        img.classList.add('active');
    logo.forEach((span, idx)=>{
                setTimeout(()=>{
                span.setAttribute('id','playAnimation');
        },(idx +1)*400);
    });
    });
    // goes to the login page

    setTimeout(()=>{
        img.classList.remove('active');
        img.classList.add('hide');
        logo.forEach((span, idx)=>{
                setTimeout(()=>{
                span.removeAttribute('id','playAnimation');
        },(idx +1)* 50);
    });

    setTimeout(()=>{

           intro.classList.add('Fade');
           window.location.href= getNextPage();
   },2000);
    },(logo.length + 0.5)*3000);
}
setInterval(async ()=>{
   
    const online = await checkInternet();
    // const stats = document.getElementById('status');
    // stats.textContent = online ? 'Online' : 'Offline';
    if(online){
        dismissed = false;
        warning.classList.remove('pop');
        if(!introPlayed){
            introPlayed = true;
        playIntro();
        console.log("status: Online");
        }
    }else if(!dismissed && !introPlayed){
        introPlayed = true;
        playIntro();
        console.log("status: Offline ");
        setTimeout(()=>{
        dismissed = true;
        warning.classList.add('pop');
        },3000);
    }
},1000);


});




// document.addEventListener('DOMContentLoaded', ()=>{
//     updateStatus();
//     setInterval(updateStatus,1000);
// });











// window.addEventListener('load',(event)=>{
//     const statusDisplay= document.getElementById('status');
//     statusDisplay.textContent = navigator.onLine ? "Online" : "Offline";
// });

// window.addEventListener('offline',(event)=>{
//     const statusDisplay= document.getElementById('status');
//     statusDisplay.textContent = "Offline";
// });
// window.addEventListener('online',(event)=>{
//     const statusDisplay= document.getElementById('status');
//     statusDisplay.textContent = "Online";
// });