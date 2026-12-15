"use strict";

const express = require("express");
const http = require("node:http");
const { randomInt } = require("node:crypto");
const { Server } = require("socket.io");

const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const codePattern = /^[ABCDEFGHJKMNPQRSTUVWXYZ2-9]{6}$/;
const randomPick=7;
const inputKeys = new Set(["w", "a", "s", "d", "j", "k", "u", "i", "o", "l", "qte"]);

function createGameServer() {
 const app = express();
 const server = http.createServer(app);
 const io = new Server(server, { maxHttpBufferSize: 262144 });
 const rooms = new Map();
 const send = (socket, type, data={}) => socket?.emit("game", { type, ...data });

 app.use("/assets", express.static(__dirname + "/assets", {index:false}));
 for (const filename of ["index.html","main.css","main.js","audio.js","language.js","skill-animation.js","socket.io.min.js"]) {
  app.get("/" + filename, (_, res) => res.sendFile(filename, {root:__dirname}));
 }
 app.get("/", (_,res) => res.sendFile("index.html",{root:__dirname}));

 function makeCode() {
  let code;
  do {
   code = Array.from({ length:6 }, () => alphabet[randomInt(alphabet.length)]).join("");
  } while (rooms.has(code));
  return code;
 }

 function lobby(room, type="lobby") {
  send(room.host,type,{seat:1,roomCode:room.code,ready:Boolean(room.guest)});
  send(room.guest,type,{seat:2,roomCode:room.code,ready:true});
 }

 function broadcast(room,type,data) {
  send(room.host,type,data);
  send(room.guest,type,data);
 }

 io.on("connection", socket => {
  let room;
  let seat = 0;
  socket.on("latency", ack => {if(typeof ack==="function")ack();});
  socket.on("game", message => {
   if (!message || typeof message !== "object") return;
   const { type } = message;
   if (!room) {
    if (type === "create-room") {
     const code=makeCode();
     room={code,host:socket,guest:null,phase:"lobby",picks:[0,1],chosen:[false,false],confirmed:new Set(),roundTime:120};
     rooms.set(code,room);
     seat=1;
     lobby(room,"room-created");
    } else if (type === "join-room") {
     const code=typeof message.roomCode==="string"?message.roomCode.trim().toUpperCase():"";
     const candidate=codePattern.test(code)?rooms.get(code):null;
     if (!candidate || candidate.guest) {
      send(socket,"error",{message:candidate?"该房间已满":"该房间不存在"});
      return;
     }
     room=candidate;room.guest=socket;seat=2;
     lobby(room,"room-joined");
    }
    return;
   }

   if (type==="lobby" && room.guest) {
    room.phase="lobby";lobby(room);
   } else if (type==="select" && seat===1 && room.guest && room.phase==="lobby") {
    room.phase="select";room.chosen=[false,false];room.confirmed.clear();
    broadcast(room,"select",{picks:room.picks});
   } else if (type==="pick" && room.phase==="select" && !room.confirmed.has(seat)) {
    const {index}=message;
    if (!Number.isInteger(index) || index<0 || index>randomPick) return;
    room.picks[seat-1]=index;room.chosen[seat-1]=true;
    broadcast(room,"picks",{picks:room.picks,chosen:room.chosen});
   } else if (type==="confirm" && room.phase==="select" && room.chosen[seat-1] && !room.confirmed.has(seat)) {
    if (seat===1 && [60,120,180].includes(message.roundTime)) room.roundTime=message.roundTime;
    room.confirmed.add(seat);
    if (room.confirmed.size!==2)return;
    room.phase="battle";
    const picks=room.picks.map(index=>index===randomPick?randomInt(randomPick):index);
    broadcast(room,"battle-start",{stage:randomInt(6),picks,roundTime:room.roundTime});
   } else if (type==="input" && room.phase==="battle" && seat===2) {
    if (inputKeys.has(message.key) && typeof message.down==="boolean") {
     send(room.host,"input",{key:message.key,down:message.down});
    }
   } else if (seat===1 && room.phase==="battle" && ["battle-state","sound","voice","result"].includes(type)) {
    if (type==="result")room.phase="result";
    room.guest?.emit("game",message);
   }
  });

  socket.on("disconnect", () => {
   if (!room) return;
   if (seat===1) {
    rooms.delete(room.code);
    room.guest?.disconnect(true);
   } else if (rooms.get(room.code)===room) {
    room.guest=null;room.phase="lobby";
    send(room.host,"peer-left");
   }
  });
 });
 return { server, io };
}

if (require.main===module) {
 const { server }=createGameServer();
 const port=Number(process.env.PORT)||8000;
 server.listen(port,"0.0.0.0",()=>console.log("斗魂交锋 http://localhost:"+port));
}

module.exports={createGameServer};
