const players = [
{name:'', hand:[], bot:false},
{name:'BOT 1', hand:[], bot:true},
{name:'BOT 2', hand:[], bot:true},
{name:'BOT 3', hand:[], bot:true}
];

let stock = [];
let board = [];
let currentPlayer = 0;
let leftValue = null;
let rightValue = null;

const dotPatterns = {
0: [],
1: [4],
2: [0,8],
3: [0,4,8],
4: [0,2,6,8],
5: [0,2,4,6,8],
6: [0,2,3,5,6,8]
};

function createDomino(a,b,hidden=false){

const domino = document.createElement('div');

const isDouble = a===b;

domino.className = isDouble
? 'domino'
: 'domino horizontal';

if(hidden){

domino.className =
'hiddenDomino'+(isDouble?'':' hidden-horizontal');

return domino;

}

const half1 = document.createElement('div');
half1.className='half';

const half2 = document.createElement('div');
half2.className='half';

addDots(half1,a);
addDots(half2,b);

domino.appendChild(half1);
domino.appendChild(half2);

return domino;

}

function addDots(container,num){

for(let i=0;i<9;i++){

const spot = document.createElement('div');

if(dotPatterns[num].includes(i)){

const dot = document.createElement('div');

dot.className='dot';

spot.appendChild(dot);

}

container.appendChild(spot);

}

}

function generateDominoes(){

const arr=[];

for(let i=0;i<=6;i++){

for(let j=i;j<=6;j++){

arr.push([i,j]);

}

}

return arr;

}

function shuffle(array){

for(let i=array.length-1;i>0;i--){

const j=Math.floor(Math.random()*(i+1));

[array[i],array[j]]=[array[j],array[i]];

}

}

function startGame(){

const name=document.getElementById('playerNameInput').value.trim();

if(!name){

alert('Escribe tu nombre');

return;

}

players[0].name=name;

document.getElementById('bottomPlayer').innerText=name;

stock=generateDominoes();

shuffle(stock);

for(let p of players){

p.hand=[];

for(let i=0;i<7;i++){

p.hand.push(stock.pop());

}

}

board=[];

startWithDoubleSix();

document.getElementById('loginScreen').style.display='none';

render();

if(players[currentPlayer].bot){

setTimeout(botPlay,1000);

}

}

function startWithDoubleSix(){

for(let p=0;p<players.length;p++){

for(let i=0;i<players[p].hand.length;i++){

const tile = players[p].hand[i];

if(tile[0]===6 && tile[1]===6){

players[p].hand.splice(i,1);

board.push([6,6]);

leftValue=6;
rightValue=6;

currentPlayer=(p+1)%4;

return;

}

}

}

}

function render(){

renderBoard();
renderHands();

document.getElementById('message').innerHTML =
'🎯 Turno de: <b>'+
players[currentPlayer].name+
'</b> | Extremos: ['+
leftValue+' • '+rightValue+']';

const myTurn = currentPlayer===0;

document.getElementById('drawBtn').disabled=!myTurn;
document.getElementById('passBtn').disabled=!myTurn;

}

function renderBoard(){

const boardDiv=document.getElementById('board');

boardDiv.innerHTML='';

board.forEach(tile=>{

const d=createDomino(tile[0],tile[1]);

boardDiv.appendChild(d);

});

}

function renderHands(){

const top=document.getElementById('topHand');
const left=document.getElementById('leftHand');
const right=document.getElementById('rightHand');
const bottom=document.getElementById('bottomHand');

top.innerHTML='';
left.innerHTML='';
right.innerHTML='';
bottom.innerHTML='';

players[1].hand.forEach(()=>{
top.appendChild(createDomino(0,0,true));
});

players[2].hand.forEach(()=>{
left.appendChild(createDomino(0,0,true));
});

players[3].hand.forEach(()=>{
right.appendChild(createDomino(0,0,true));
});

players[0].hand.forEach((tile,index)=>{

const d=createDomino(tile[0],tile[1]);

if(currentPlayer===0){

d.onclick=()=>playTile(index);

}

bottom.appendChild(d);

});

}

function canPlay(tile){

return tile.includes(leftValue)
|| tile.includes(rightValue);

}

function playerHasMove(player){

return player.hand.some(tile=>canPlay(tile));

}

function playTile(index){

if(currentPlayer!==0)return;

const tile=players[0].hand[index];

if(!canPlay(tile)){

alert('Movimiento inválido');

return;

}

makeMove(tile,players[0].hand,index);

}

function makeMove(tile,hand,index){

if(tile[0]===rightValue){

board.push(tile);

rightValue=tile[1];

}
else if(tile[1]===rightValue){

board.push([tile[1],tile[0]]);

rightValue=tile[0];

}
else if(tile[1]===leftValue){

board.unshift(tile);

leftValue=tile[0];

}
else if(tile[0]===leftValue){

board.unshift([tile[1],tile[0]]);

leftValue=tile[1];

}

hand.splice(index,1);

render();

if(hand.length===0){

endGame(currentPlayer===0);

return;

}

nextTurn();

}

function nextTurn(){

currentPlayer=(currentPlayer+1)%4;

render();

if(players[currentPlayer].bot){

setTimeout(botPlay,1000);

}

}

function botPlay(){

const bot=players[currentPlayer];

for(let i=0;i<bot.hand.length;i++){

if(canPlay(bot.hand[i])){

makeMove(bot.hand[i],bot.hand,i);

return;

}

}

while(stock.length>0){

const newTile = stock.pop();

bot.hand.push(newTile);

render();

if(canPlay(newTile)){

setTimeout(()=>{

makeMove(newTile,bot.hand,bot.hand.length-1);

},700);

return;

}

}

nextTurn();

}

function endGame(win){

const modal=document.getElementById('resultModal');

modal.style.display='flex';

document.getElementById('resultTitle').innerText =
win ? '🎉 GANASTE' : '😢 PERDISTE';

document.getElementById('resultText').innerText =
win
? 'Excelente partida profesional.'
: 'Un bot ganó esta ronda.';

}

document.getElementById('drawBtn').onclick=()=>{

if(currentPlayer!==0)return;

if(playerHasMove(players[0])){

alert('Ya tienes movimiento');

return;

}

if(stock.length===0){

alert('No hay más fichas');

return;

}

let foundPlayable = false;

while(stock.length>0 && !foundPlayable){

const newTile = stock.pop();

players[0].hand.push(newTile);

if(canPlay(newTile)){

foundPlayable = true;

}

}

render();

};

document.getElementById('passBtn').onclick=()=>{

if(currentPlayer!==0)return;

if(playerHasMove(players[0])){

alert('No puedes pasar');

return;

}

nextTurn();

};