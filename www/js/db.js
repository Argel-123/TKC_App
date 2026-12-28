const sqlite = require('sqlite3');

const db = new sqlite.Database("./TKC.db",(err)=>{
        if(err){
            return console.log(err);
        }
        console.log("Connected Successfully!");
    });
    db.close((err)=>{
        if(err){
                return console.log(err);
            }
            console.log("Connection closed!");
    });

// db.run(
// (`CREATE TABLE`)



// );
