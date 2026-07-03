import { ChatProvider, useChat } from './context/ChatContext';
import LoginScreen from './components/LoginScreen';
import ChatRoom from './components/ChatRoom';

const AppContent = () => {
  const { username } = useChat();
  return username ? <ChatRoom /> : <LoginScreen />;
};

function App() {
  return (
    <ChatProvider>
      <AppContent />
    </ChatProvider>
  );
}

export default App;
