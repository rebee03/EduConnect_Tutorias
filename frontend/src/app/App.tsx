import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'sonner';
import { StoreProvider } from './providers/StoreProvider';
import { AppRouter } from './providers/router/AppRouter';

function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Toaster richColors position="top-right" />
        <AppRouter />
      </BrowserRouter>
    </StoreProvider>
  );
}

export default App;
