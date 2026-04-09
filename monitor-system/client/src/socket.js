import { io } from 'socket.io-client';

// autoConnect + 기본 재연결(재시도 간격 등은 socket.io-client 기본값)
const socket = io('http://localhost:4000', {
  autoConnect: true,
  reconnection: true,
});

export default socket;
