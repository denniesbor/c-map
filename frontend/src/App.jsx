import { useContext } from "react";
import { AppContext } from "./contexts/contextAPI";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import MainBody from "./components/MainBody";

function App() {
  const { isLoggedIn } = useContext(AppContext);

  return (
    <>
      <Navbar />
      {isLoggedIn ? (
        <>
          <MainBody />
          <Footer />
        </>
      ) : (
        <div className="login-message">
          <p className="login-message-kicker">C-MAP workspace</p>
          <h1>Power-system mapping in one focused workspace.</h1>
          <p>Sign in above to review substations and manage map markers.</p>
        </div>
      )}
    </>
  );
}

export default App;
