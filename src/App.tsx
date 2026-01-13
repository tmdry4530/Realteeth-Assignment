import { AppProviders } from '@/app/providers';
import { HomePage } from '@/pages/home';
import { ToastContainer } from '@/shared/ui';

function App() {
  return (
    <AppProviders>
      <HomePage />
      <ToastContainer />
    </AppProviders>
  );
}

export default App;
