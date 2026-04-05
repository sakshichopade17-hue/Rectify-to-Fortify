console.log("Game started");

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let player = {
x:50,
y:180,
width:40,
height:40,
speed:5
};

let bullets = [];
let resistors = [];
let rectifiers = [];
let rectifierType = "AC";
let score = 0;
let gameTime = 60; // seconds
let gameOver = false;
let gameStarted = false;
let applianceOn = false;
let timerInterval;
let flickerToggle = true;
let scorePopups = [];


document.addEventListener("keydown", function(e){

if(e.key === "ArrowUp"){
player.y -= player.speed;
}

if(e.key === "ArrowDown"){
player.y += player.speed;
}

if(e.key === " " || e.code === "Space"){
shootBullet();
}

});

function shootBullet(){

bullets.push({
x: player.x + player.width,
y: player.y + player.height/2,
radius:6,
speed:6
});

}

function spawnResistor(){

resistors.push({
x: canvas.width,
y: Math.random() * (canvas.height - 40),
width:40,
height:40,
speed:2
});

}

function drawPlayer(){

ctx.fillStyle="cyan";
ctx.fillRect(player.x,player.y,player.width,player.height);

}

function drawBullets(){

for(let i=0;i<bullets.length;i++){

let bullet = bullets[i];
bullet.x += bullet.speed;

// 🔵 AC WAVEFORM (before rectifier)
if(rectifierType === "AC"){

ctx.strokeStyle = "yellow";
ctx.lineWidth = 2;
ctx.beginPath();

let amplitude = 5;
let wavelength = 10;

for(let x=0; x<20; x++){
let y = amplitude * Math.sin((x/wavelength) * Math.PI * 2);
ctx.lineTo(bullet.x + x, bullet.y + y);
}

ctx.stroke();

}

// 🟢 DC LINE (after rectifier)
// DC output
else{

// ⚡ Half Wave → flicker effect
if(rectifierType === "HWR"){

if(flickerToggle){

ctx.strokeStyle = "lime";
ctx.lineWidth = 3;

ctx.beginPath();
ctx.moveTo(bullet.x, bullet.y);
ctx.lineTo(bullet.x + 20, bullet.y);
ctx.stroke();

}
// else → skip drawing (creates flicker)

}

// ✅ Full Wave → stable DC
else{

ctx.strokeStyle = "lime";
ctx.lineWidth = 3;

ctx.beginPath();
ctx.moveTo(bullet.x, bullet.y);
ctx.lineTo(bullet.x + 20, bullet.y);
ctx.stroke();

}

}

}
}

function drawResistors(){

ctx.fillStyle="red";

for(let i=0;i<resistors.length;i++){

let r = resistors[i];

r.x -= r.speed;

ctx.fillRect(r.x,r.y,r.width,r.height);

}

}

function detectCollision(){

for(let i=0;i<bullets.length;i++){

for(let j=0;j<resistors.length;j++){

let bullet = bullets[i];
let resistor = resistors[j];

if(
bullet.x > resistor.x &&
bullet.x < resistor.x + resistor.width &&
bullet.y > resistor.y &&
bullet.y < resistor.y + resistor.height
){

bullets.splice(i,1);
resistors.splice(j,1);

score += 10;

scorePopups.push({
x: resistor.x,
y: resistor.y,
text: "+10",
life: 30
});

}

}

}

}


function gameLoop(){

if(!gameStarted){
return;
}

ctx.clearRect(0,0,canvas.width,canvas.height);
drawParticles();

if(!gameOver){

drawPlayer();
drawAppliance();
drawBullets();
drawResistors();
drawRectifiers();

detectCollision();
detectRectifierPickup();

drawScore();
drawScorePopups();
drawPowerUI();
// ⚡ toggle flicker effect
if(rectifierType === "HWR"){
flickerToggle = !flickerToggle;
}


requestAnimationFrame(gameLoop);

}else{

ctx.fillStyle="white";
ctx.font="40px Arial";
ctx.fillText("GAME OVER",300,150);

ctx.font="25px Arial";
ctx.fillText("Final Score: " + score,320,200); 

if(applianceOn) {
    ctx.fillText("DC Appliance Powered!",270,250);
}else{
    ctx.fillText("Appliance Failed (Need Rectifier)",200,250);
}

}

}

function drawPowerUI(){

ctx.fillStyle = "white";
ctx.font = "16px Arial";

ctx.fillText("Power Mode:", 600, 30);

// AC
if(rectifierType === "AC"){
ctx.fillStyle = "red";
ctx.fillText("AC ⚡", 700, 30);
}

// HWR
else if(rectifierType === "HWR"){
ctx.fillStyle = "blue";
ctx.fillText("HWR ⚡", 700, 30);
}

// FWR
else{
ctx.fillStyle = "lime";
ctx.fillText("FWR ⚡", 700, 30);
}

}

function drawScorePopups(){

for(let i=0;i<scorePopups.length;i++){

let p = scorePopups[i];

ctx.fillStyle = "yellow";
ctx.font = "18px Arial";
ctx.fillText(p.text, p.x, p.y);

p.y -= 1;     // float up
p.life--;

if(p.life <= 0){
scorePopups.splice(i,1);
}

}

}






function drawScore(){

ctx.fillStyle = "white";
ctx.font = "20px Arial";

ctx.fillText("Score: " + score,20,30);
ctx.fillText("Rectifier : " + rectifierType,20,60);
ctx.fillText("Time : " + gameTime,20,90);

}

function spawnRectifier(){

let type = Math.random() > 0.5 ? "HWR" : "FWR";

rectifiers.push({
x: canvas.width,
y: Math.random() * (canvas.height - 30),
radius:15,
speed:2,
type:type
});

}

function drawRectifiers(){

for(let i=0;i<rectifiers.length;i++){

let r = rectifiers[i];

r.x -= r.speed;

ctx.beginPath();
ctx.arc(r.x,r.y,r.radius,0,Math.PI*2);

if(r.type === "HWR"){
ctx.fillStyle = "blue";
}else{
ctx.fillStyle = "green";
}

ctx.fill();

ctx.fillStyle = "white";
ctx.font = "10px Arial";
ctx.fillText(r.type,r.x-10,r.y+3);

}

}

function detectRectifierPickup(){

for(let i=0;i<rectifiers.length;i++){

let r = rectifiers[i];

if(
player.x < r.x &&
player.x + player.width > r.x &&
player.y < r.y &&
player.y + player.height > r.y
){

rectifierType = r.type;
applianceOn=true;
rectifiers.splice(i,1);

}

}

}

function updateTimer(){
if(!gameStarted) return;
if(gameTime > 0){
gameTime--;
}else{
gameOver = true;
clearInterval(timerInterval);

if(rectifierType === "HWR" || rectifierType === "FWR") {
    applianceOn = true;
}
}

}

function startGame(){

gameStarted = true;
gameOver = false;
score = 0;
gameTime=60;
applianceOn=false;
rectifierType="AC";

document.getElementById("startBtn").style.display = "none";

timerInterval=setInterval(updateTimer,1000);
gameLoop();   // start the game

}

function drawAppliance(){

let x = 700;
let y = 180;

// Bulb base
ctx.fillStyle = "white";
ctx.beginPath();
ctx.arc(x, y, 15, 0, Math.PI * 2);
ctx.fill();

// Bulb glow effect if ON
if(applianceOn){

// glow
if(applianceOn){

if(rectifierType === "HWR"){

// flickering glow
if(flickerToggle){
ctx.shadowColor = "yellow";
ctx.shadowBlur = 15;
ctx.fillStyle = "yellow";
}else{
ctx.shadowBlur = 0;
ctx.fillStyle = "gray";
}

}else{

// full wave → stable bright
ctx.shadowColor = "yellow";
ctx.shadowBlur = 30;
ctx.fillStyle = "yellow";

}

}
}else{

ctx.fillStyle = "gray";
ctx.beginPath();
ctx.arc(x, y, 15, 0, Math.PI * 2);
ctx.fill();

}

// base of bulb
ctx.fillStyle = "silver";
ctx.fillRect(x - 5, y + 15, 10, 10);

// label
ctx.fillStyle = "white";
ctx.font = "14px Arial";
ctx.fillText("Bulb", x - 20, y + 40);

}

function showGame(){

console.log("Continue button clicked");

document.getElementById("instructions").style.display = "none";

document.getElementById("gameCanvas").style.display = "block";

document.getElementById("startBtn").style.display = "block";

}

let particles = [];

for(let i=0;i<60;i++){
particles.push({
x: Math.random() * canvas.width,
y: Math.random() * canvas.height,
radius: Math.random()*2 + 1,
speed: Math.random()*1 + 0.5
});
}

function drawParticles(){

ctx.fillStyle = "rgba(0,255,255,0.7)";

for(let i=0;i<particles.length;i++){

let p = particles[i];

p.x -= p.speed;

if(p.x < 0){
p.x = canvas.width;
p.y = Math.random()*canvas.height;
}

ctx.beginPath();
ctx.arc(p.x,p.y,p.radius,0,Math.PI*2);
ctx.fill();

}

}


setInterval(spawnResistor,2000);
setInterval(spawnRectifier,5000);

