import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import './App.css';

const socket = io('https://realtime-chat-app-backend-7tok.onrender.com');

function App() {
  const [isConnected, setIsConnected] = useState(false);
  const [message, setMessage] = useState('');
  const [messageList, setMessageList] = useState([]);
  const [username, setUsername] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [hasJoined, setHasJoined] = useState(false);

  useEffect(() => {
    socket.on('connect', () => {
      setIsConnected(true);
    });

    socket.on('chat_history', (history) => {
      const formatted = history.map((msg) => ({
        text: msg.text,
        sender: msg.username,
        time: new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }));
      setMessageList(formatted);
    });

    socket.on('receive_message', (data) => {
      setMessageList((prevList) => [...prevList, data]);
    });

    return () => {
      socket.off('connect');
      socket.off('chat_history');
      socket.off('receive_message');
    };
  }, []);

  const joinChat = () => {
    if (nameInput.trim() !== '') {
      setUsername(nameInput);
      setHasJoined(true);
    }
  };

  const sendMessage = () => {
    if (message.trim() !== '') {
      const messageData = {
        text: message,
        sender: username,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      socket.emit('send_message', messageData);
      setMessage('');
    }
  };

  // Show name entry screen first
  if (!hasJoined) {
    return (
      <div className="join-container">
        <h1>Chat App</h1>
        <p>Enter your name to join the chat</p>
        <input
          type="text"
          value={nameInput}
          onChange={(e) => setNameInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && joinChat()}
          placeholder="Your name"
        />
        <button onClick={joinChat}>Join Chat</button>
      </div>
    );
  }

  // Show chat screen after joining
  return (
    <div className="chat-container">
      <div className="chat-header">
        <h1>Chat App</h1>
        <p>{isConnected ? '🟢 Connected' : '🔴 Not Connected'} | Logged in as: <b>{username}</b></p>
      </div>

      <div className="message-list">
        {messageList.map((msg, index) => (
          <div key={index} className="message-bubble">
            <span className="sender">{msg.sender}</span>
            <span className="time">{msg.time}</span>
            <div className="text">{msg.text}</div>
          </div>
        ))}
      </div>

      <div className="chat-input-area">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Type a message..."
        />
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}

export default App;