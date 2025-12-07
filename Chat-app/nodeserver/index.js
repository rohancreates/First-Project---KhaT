// Node server which will handle socket io connections
const io = require("socket.io")(8000, {
    cors: {
        origin: "*",
    }
});

console.log('Socket.IO server starting on port 8000');

const users = {};

io.on('connection', socket=>{
    console.log('Socket connected:', socket.id);
    // If any new user joins, let other users connected to the server know!
    socket.on('new-user-joined', name=>{
        // console.log("New user", name)
        users[socket.id] = name;
        socket.broadcast.emit('user-joined', name);
    })
socket.on('send', message=>{
        socket.broadcast.emit('receive', {message: message, name: users[socket.id]})

});
    // If a client requests to clear the chat, broadcast to all clients
    socket.on('clear-chat', () => {
        const name = users[socket.id] || 'Someone';
        console.log(`${name} requested chat clear`);
        io.emit('clear-chat', name);
    });
    // If someone leaves the chat, let others know!
    socket.on('disconnect', message=>{
        socket.broadcast.emit('left', users[socket.id]);
        delete users[socket.id];
    })
});
