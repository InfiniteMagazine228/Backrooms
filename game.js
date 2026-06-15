const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

canvas.width = innerWidth;
canvas.height = innerHeight;

const keys = {};

addEventListener("keydown", e => keys[e.key.toLowerCase()] = true);
addEventListener("keyup", e => keys[e.key.toLowerCase()] = false);

let flashlight = true;

addEventListener("keydown", e=>{
    if(e.key.toLowerCase()==="f"){
        flashlight=!flashlight;
    }
});

const mapSize = 30;
const cellSize = 100;

let map = [];

for(let y=0;y<mapSize;y++){
    let row=[];

    for(let x=0;x<mapSize;x++){

        if(
            x===0||
            y===0||
            x===mapSize-1||
            y===mapSize-1
        ){
            row.push(1);
        }else{
            row.push(Math.random()<0.25 ? 1 : 0);
        }
    }

    map.push(row);
}

let player = {
    x:150,
    y:150,
    angle:0
};

let monster = {
    x:2000,
    y:2000
};

function isWall(x,y){

    let mx=Math.floor(x/cellSize);
    let my=Math.floor(y/cellSize);

    if(
        mx<0||
        my<0||
        mx>=mapSize||
        my>=mapSize
    ){
        return true;
    }

    return map[my][mx];
}

function movePlayer(){

    let speed = keys["shift"] ? 4 : 2;

    let dx=0;
    let dy=0;

    if(keys["w"]){
        dx += Math.cos(player.angle)*speed;
        dy += Math.sin(player.angle)*speed;
    }

    if(keys["s"]){
        dx -= Math.cos(player.angle)*speed;
        dy -= Math.sin(player.angle)*speed;
    }

    if(keys["a"]){
        player.angle -= 0.05;
    }

    if(keys["d"]){
        player.angle += 0.05;
    }

    if(!isWall(player.x+dx,player.y)){
        player.x+=dx;
    }

    if(!isWall(player.x,player.y+dy)){
        player.y+=dy;
    }
}

function updateMonster(){

    let dx = player.x-monster.x;
    let dy = player.y-monster.y;

    let dist = Math.hypot(dx,dy);

    if(dist<800){

        monster.x += dx/dist*1.5;
        monster.y += dy/dist*1.5;
    }

    if(dist<30){

        document.getElementById("gameover").style.display="flex";
    }
}

function castRay(angle){

    let distance=0;

    while(distance<2000){

        let x=player.x+Math.cos(angle)*distance;
        let y=player.y+Math.sin(angle)*distance;

        if(isWall(x,y)){
            return distance;
        }

        distance+=5;
    }

    return 2000;
}

function render(){

    ctx.fillStyle="#111";
    ctx.fillRect(0,0,canvas.width,canvas.height);

    const fov=Math.PI/3;

    for(let x=0;x<canvas.width;x++){

        let rayAngle=
            player.angle-fov/2+
            (x/canvas.width)*fov;

        let dist=castRay(rayAngle);

        dist*=Math.cos(rayAngle-player.angle);

        let wallHeight=
            (cellSize*500)/dist;

        let brightness=
            flashlight
            ? Math.max(0,255-dist/8)
            : Math.max(0,80-dist/20);

        ctx.fillStyle=
        `rgb(${brightness},
             ${brightness},
             ${brightness*0.8})`;

        ctx.fillRect(
            x,
            canvas.height/2-wallHeight/2,
            1,
            wallHeight
        );
    }

    let dx=monster.x-player.x;
    let dy=monster.y-player.y;

    let dist=Math.hypot(dx,dy);

    let angle=
        Math.atan2(dy,dx)-player.angle;

    while(angle<-Math.PI) angle+=Math.PI*2;
    while(angle>Math.PI) angle-=Math.PI*2;

    if(Math.abs(angle)<Math.PI/6){

        let size=8000/dist;

        let sx=
            canvas.width/2+
            angle*700;

        ctx.fillStyle="red";

        ctx.fillRect(
            sx-size/2,
            canvas.height/2-size/2,
            size,
            size
        );
    }
}

function loop(){

    movePlayer();
    updateMonster();
    render();

    requestAnimationFrame(loop);
}

loop();

addEventListener("resize",()=>{

    canvas.width=innerWidth;
    canvas.height=innerHeight;

});
