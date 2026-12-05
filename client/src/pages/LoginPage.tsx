import { isOAuthErrorCode, oauthErrorMessages } from "@leadflow/shared";
import { useEffect } from "react";
import toast from "react-hot-toast";
import { useSearchParams } from "react-router-dom";
import Footer from "../components/Footer";
import LoginForm from "../components/forms/LoginForm";
import Header from "../components/Header";

const LoginPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // A failed Google or GitHub sign-in sends the user back here with ?error=<code>
  useEffect(() => {
    const code = searchParams.get("error");
    if (!code) {
      return;
    }
    const message = isOAuthErrorCode(code)
      ? oauthErrorMessages[code]
      : oauthErrorMessages.failed;
    // The id stops the same toast from showing twice
    toast.error(message, { id: "oauth-error" });
    setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams]);

  return (
    <div>
      <Header />
      <main className="flex-1 px-10 sm:px-14 md:px-20 flex justify-center items-center">
        <div className="py-20 w-full max-w-sm">
          <h4 className="font-bold text-3xl text-gray-900 text-center dark:text-white">
            Welcome Back
          </h4>
          <p className="text-slate-500 mt-2 text-lg font-light text-center dark:text-gray-300">
            Login to manage your leads
          </p>
          <LoginForm />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default LoginPage;
