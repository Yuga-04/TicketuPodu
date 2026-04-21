const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:5000';

let ws = null;
let reconnectAttempts = 0;
const maxReconnectAttempts = 5;
const reconnectDelay = 3000;

const listeners = new Map();

export const connectWebSocket = (userId) => {
  return new Promise((resolve, reject) => {
    try {
      ws = new WebSocket(WS_URL);

      ws.onopen = () => {
        console.log('[WebSocket] Connected');
        reconnectAttempts = 0;
        
        // Authenticate
        ws.send(JSON.stringify({
          type: 'auth',
          userId: userId,
        }));
        
        resolve();
      };

      ws.onmessage = (event) => {
        const message = JSON.parse(event.data);
        console.log('[WebSocket] Message received:', message.type);
        
        // Notify all listeners
        if (listeners.has(message.type)) {
          listeners.get(message.type).forEach(callback => callback(message));
        }
        
        // Also notify general listeners
        if (listeners.has('*')) {
          listeners.get('*').forEach(callback => callback(message));
        }
      };

      ws.onerror = (error) => {
        console.error('[WebSocket] Error:', error);
        reject(error);
      };

      ws.onclose = () => {
        console.log('[WebSocket] Disconnected');
        
        // Attempt reconnect
        if (reconnectAttempts < maxReconnectAttempts) {
          reconnectAttempts++;
          console.log(`[WebSocket] Reconnecting... Attempt ${reconnectAttempts}`);
          setTimeout(() => connectWebSocket(userId), reconnectDelay);
        }
      };
    } catch (error) {
      reject(error);
    }
  });
};

export const disconnectWebSocket = () => {
  if (ws) {
    ws.close();
    ws = null;
  }
};

export const sendMessage = (message) => {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(message));
  } else {
    console.warn('[WebSocket] Not connected');
  }
};

export const onMessage = (type, callback) => {
  if (!listeners.has(type)) {
    listeners.set(type, []);
  }
  listeners.get(type).push(callback);
  
  // Return unsubscribe function
  return () => {
    const callbacks = listeners.get(type);
    const index = callbacks.indexOf(callback);
    if (index > -1) {
      callbacks.splice(index, 1);
    }
  };
};

export const offMessage = (type, callback) => {
  if (listeners.has(type)) {
    const callbacks = listeners.get(type);
    const index = callbacks.indexOf(callback);
    if (index > -1) {
      callbacks.splice(index, 1);
    }
  }
};

export const isConnected = () => {
  return ws && ws.readyState === WebSocket.OPEN;
};

export default {
  connect: connectWebSocket,
  disconnect: disconnectWebSocket,
  send: sendMessage,
  on: onMessage,
  off: offMessage,
  isConnected,
};
