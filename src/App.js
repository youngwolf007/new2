import { BrowserRouter} from "react-router-dom";
import "bootstrap-icons/font/bootstrap-icons.css";
import DynamicRouter from "./components/DynamicRouter";

function App() {

  return (
    <BrowserRouter basename={process.env.PUBLIC_URL}>
      <DynamicRouter />
    </BrowserRouter>
  );
}
export default App;
