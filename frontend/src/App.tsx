import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router";
import background from "./animations/bg.json";
import AccountForm from "./components/AccountForm";
import { AuthProvider, RequireLogin } from "./components/Auth";
import Footer from "./components/Footer";
import Header from "./components/Header";
import Lottie from "./components/Lottie";
import Page from "./components/Page";
import { ToastProvider } from "./components/Toast";
import Home from "./pages/Home";
import PostCreate from "./pages/PostCreate";
import PostDetail from "./pages/PostDetail";
import PostEdit from "./pages/PostEdit";

/** Scrolls to the top, or to the `#section` in the URL, after each navigation. */
function useScrollToLocation() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash, key]);
}

function App() {
  useScrollToLocation();

  return (
    <AuthProvider>
      <ToastProvider>
        <Lottie className="bg-lottie" animation={background} fit="xMidYMid slice" />
        <div className="bg-dots" aria-hidden="true" />
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/posts/create"
            element={
              <RequireLogin>
                <PostCreate />
              </RequireLogin>
            }
          />
          <Route path="/posts/:id" element={<PostDetail />} />
          <Route
            path="/posts/:id/edit"
            element={
              <RequireLogin>
                <PostEdit />
              </RequireLogin>
            }
          />
          <Route path="/login" element={<AccountForm key="login" />} />
          <Route path="/signup" element={<AccountForm key="signup" isNew />} />
          <Route path="*" element={<Page title="Page not found" backTo="/" backLabel="Home" />} />
        </Routes>
        <Footer />
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
