import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export const PleaseVerifyEmailPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    setTimeout(() => {
      navigate("/", { replace: true });
    }, 3000);
  }, [navigate]);

  return (
    <div className="content-container">
      <h1>thanks for signing up</h1>
      <p>
        a verification email has been sent to the email adress u provided.
        please verify your email to unlock full site features.
      </p>
    </div>
  );
};
