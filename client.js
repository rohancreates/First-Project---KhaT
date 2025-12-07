const socket = io('http://localhost:8000');

var audio = new Audio('materials/funnyting.wav');
// robust append: query container at call time so script can run before DOM ready
const append = (message, position)=>{
    const messageContainer = document.querySelector('.container');
    if (!messageContainer) {
        console.warn('append: .container not found in DOM');
        return;
    }
    const messageElement = document.createElement('div');
    messageElement.innerText = message;
    messageElement.classList.add('message');
    if (position === 'left') messageElement.classList.add('messageleft');
    else if (position === 'right') messageElement.classList.add('messageright');
    else messageElement.classList.add('messagecenter');
    messageContainer.append(messageElement);
    if (position === 'left') {
        audio.play();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('send-container');
    const messageInput = document.getElementById('messageInput');
    const clearButton = document.getElementById('clearButton');

    if (form) {
        form.addEventListener('submit', (e)=>{
            e.preventDefault();
            const message = messageInput.value;
            if (!message || message.trim() === '') return;
            append(`You: ${message}`, 'right');
            socket.emit('send', message);
            messageInput.value = '';
        });
    }

    if (clearButton) {
        clearButton.addEventListener('click', () => {
            // ask server to clear for everyone
            socket.emit('clear-chat');
        });
    }

    // Prompt for name and validate; avoid showing 'null' when user cancels
    let name = prompt('Enter your name to join Khat');
    if (!name || name.trim() === '') {
        // try one more time
        name = prompt('Name was empty. Please enter your name (or click OK to use Anonymous):');
        if (!name || name.trim() === '') {
            name = 'Anonymous';
        }
    }

    socket.emit('new-user-joined', name);
});

socket.on('user-joined', name=>{
    // show join notification styled like other messages
    append(`are ${name} padhaar chuke hai`, 'center')
});

socket.on('receive', data=>{
    append(`${data.name} : ${data.message}`, 'left')
})

socket.on('left', name => {
    // show left notification as a left-aligned chat message
    append(` damm, ${name} left the chat`, 'center');
});

// when server broadcasts clear-chat, clear container and show who cleared
socket.on('clear-chat', (name) => {
    const container = document.querySelector('.container');
    if (container) container.innerHTML = '';
    append(`${name} cleared messages`, 'center');
});
