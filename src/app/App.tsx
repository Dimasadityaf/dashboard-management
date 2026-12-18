import { BrowserRouter } from "react-router-dom";
import { Providers } from "@/app/providers";
import { AppRoutes } from "@/app/routes";

function App() {
  return (
    <BrowserRouter>
      <Providers>
        <AppRoutes />
      </Providers>
    </BrowserRouter>
  );
}

export default App;
