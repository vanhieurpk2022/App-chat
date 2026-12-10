import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import App from './App.tsx'
import { BrowserRouter } from 'react-router'
import { Provider } from 'react-redux'
import { store } from './store/store.ts'
import { chatSocket } from './wss/ChatWebSocket.ts'
import { persistAuth } from './model/LoginSubcribe.ts'
import { ChatSocketHandle } from './wss/ChatSocketHandle.ts'
import { AuthSocketHandler } from './wss/AuthSocketHandler.ts'
import { reLoginStarted } from './store/authSlice.ts'
import { authService } from './services/authService.ts'
import { setWsStatus } from './store/chatSlice.ts'


async function init() {
  // đăng kí lắng nghe websocket
  ChatSocketHandle(store.dispatch);
  AuthSocketHandler(store.dispatch);
  try {
    // Lấy lỗi server
    chatSocket.onStatusChange = (status) => {
      store.dispatch(setWsStatus(status));
    }
    await chatSocket.connect();
    console.log("WebSocket connected!");

    // relogin
    const { user, reLoginCode } = store.getState().auth;

    if (user && reLoginCode) {
      store.dispatch(reLoginStarted());
      authService.reLogin(user, reLoginCode);
    }

  } catch (e) {
    console.error("Lỗi kết nối Socket:", e);
  }
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <Provider store={store}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </Provider>
    </StrictMode>
  );
}
init();
persistAuth(store);